-- Enable pg_net extension to allow making HTTP requests from Postgres triggers
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Function to handle push notifications for new interactions
CREATE OR REPLACE FUNCTION handle_new_interaction()
RETURNS TRIGGER AS $$
DECLARE
  partner_id UUID;
  partner_push_token TEXT;
  interaction_title TEXT;
  interaction_body TEXT;
BEGIN
  -- Determine the partner ID (the user who did NOT send the interaction)
  SELECT CASE 
    WHEN user_a = NEW.sender_id THEN user_b
    ELSE user_a
  END
  INTO partner_id
  FROM pairs 
  WHERE id = NEW.pair_id;

  -- Exit if partner doesn't exist yet
  IF partner_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Get the partner's push token
  SELECT expo_push_token INTO partner_push_token
  FROM device_tokens
  WHERE user_id = partner_id
  ORDER BY updated_at DESC
  LIMIT 1;

  -- Exit if partner has no push token
  IF partner_push_token IS NULL THEN
    RETURN NEW;
  END IF;

  -- Format the notification message based on the interaction type
  IF NEW.type = 'thinking_of_you' THEN
    interaction_title := '💛 Ducky';
    interaction_body := 'Your partner is thinking of you!';
  ELSIF NEW.type = 'hydration_reminder' THEN
    interaction_title := '💧 Ducky';
    interaction_body := 'Your partner says drink some water!';
  ELSIF NEW.type = 'sparkles' THEN
    interaction_title := '✨ Ducky';
    interaction_body := 'Your partner sent some sparkles!';
  ELSE
    interaction_title := '🐥 Ducky';
    interaction_body := 'Your partner interacted with you.';
  END IF;

  -- Send the push notification via Expo API using pg_net
  PERFORM net.http_post(
      url:='https://exp.host/--/api/v2/push/send',
      headers:='{"Content-Type": "application/json", "Accept": "application/json"}'::jsonb,
      body:=json_build_object(
        'to', partner_push_token,
        'title', interaction_title,
        'body', interaction_body,
        'sound', 'default'
      )::jsonb
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to run the function whenever a new row is added to the interactions table
DROP TRIGGER IF EXISTS on_new_interaction ON interactions;
CREATE TRIGGER on_new_interaction
  AFTER INSERT ON interactions
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_interaction();

------------------------------------------------------------------------------------------------

-- Function to handle push notifications when a pair is joined
CREATE OR REPLACE FUNCTION handle_pair_joined()
RETURNS TRIGGER AS $$
DECLARE
  creator_push_token TEXT;
BEGIN
  -- Check if user_b just changed from NULL to a value (meaning someone joined)
  IF OLD.user_b IS NULL AND NEW.user_b IS NOT NULL THEN
    
    -- Get the creator's (user_a) push token
    SELECT expo_push_token INTO creator_push_token
    FROM device_tokens
    WHERE user_id = NEW.user_a
    ORDER BY updated_at DESC
    LIMIT 1;

    -- Send push if token exists
    IF creator_push_token IS NOT NULL THEN
      PERFORM net.http_post(
          url:='https://exp.host/--/api/v2/push/send',
          headers:='{"Content-Type": "application/json", "Accept": "application/json"}'::jsonb,
          body:=json_build_object(
            'to', creator_push_token,
            'title', '🐥 Partner Joined!',
            'body', 'Your partner successfully connected to your pair code.',
            'sound', 'default'
          )::jsonb
      );
    END IF;

  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to run the function when a pair is updated
DROP TRIGGER IF EXISTS on_pair_joined ON pairs;
CREATE TRIGGER on_pair_joined
  AFTER UPDATE ON pairs
  FOR EACH ROW
  EXECUTE FUNCTION handle_pair_joined();
