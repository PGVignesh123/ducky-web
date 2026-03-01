import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://dtjinhhcbseawepgjzdi.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0amluaGhjYnNlYXdlcGdqemRpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzNjQ0ODUsImV4cCI6MjA4Nzk0MDQ4NX0.Umk4ZRmFpEXeSElwtROSQac5-0MrmneI4Hg8Vo5-F7Q';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});
