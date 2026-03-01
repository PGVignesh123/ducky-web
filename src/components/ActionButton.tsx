import React from 'react';
import {
    TouchableOpacity,
    StyleSheet,
    Animated,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

interface ActionButtonProps {
    iconName: keyof typeof Ionicons.glyphMap | keyof typeof MaterialCommunityIcons.glyphMap;
    iconFamily?: 'Ionicons' | 'MaterialCommunityIcons';
    color: string;
    onPress: () => void;
    disabled?: boolean;
    /** Filled background — used for the primary center button */
    primary?: boolean;
}

export function ActionButton({ iconName, iconFamily = 'Ionicons', color, onPress, disabled, primary }: ActionButtonProps) {
    const scaleAnim = React.useRef(new Animated.Value(1)).current;

    const size = 64;
    const bgColor = primary ? color : '#FFFFFF';
    const iconColor = primary ? '#FFFFFF' : color;
    const iconSize = 28;

    function handlePressIn() {
        Animated.spring(scaleAnim, {
            toValue: 0.9,
            useNativeDriver: true,
        }).start();
    }

    function handlePressOut() {
        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 3,
            tension: 40,
            useNativeDriver: true,
        }).start();
    }

    async function handlePress() {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
    }

    const IconComponent = iconFamily === 'MaterialCommunityIcons' ? MaterialCommunityIcons : Ionicons;

    return (
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
                style={[
                    styles.button,
                    {
                        backgroundColor: bgColor,
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                    },
                    disabled && styles.disabled,
                ]}
                onPress={handlePress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={disabled}
                activeOpacity={0.8}
            >
                <IconComponent name={iconName as any} size={iconSize} color={iconColor} />
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    button: {
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 2,
    },
    disabled: {
        opacity: 0.5,
    },
});
