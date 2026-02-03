import React, { useState, useRef, useMemo } from 'react';
import {
    View,
    TouchableOpacity,
    StyleSheet,
    Animated,
    PanResponder,
    Dimensions,
    Platform,
} from 'react-native';
import { Home, Compass, FolderHeart, Menu, X } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';
import { Text } from './Text';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BUTTON_SIZE = 56;
const MENU_ITEM_SIZE = 50;

interface FloatingMenuProps {
    onNavigate: (screen: 'Home' | 'Explore' | 'Library') => void;
    currentScreen: string;
}

export const FloatingMenu: React.FC<FloatingMenuProps> = ({ onNavigate, currentScreen }) => {
    const { theme } = useTheme();
    const [isExpanded, setIsExpanded] = useState(false);

    const [contentSide, setContentSide] = useState<'left' | 'right'>('left');
    const wasExpandedRef = useRef(false);

    const pan = useRef(new Animated.ValueXY({ x: SCREEN_WIDTH - BUTTON_SIZE - 20, y: SCREEN_HEIGHT - BUTTON_SIZE - 100 })).current;
    const menuAnimation = useRef(new Animated.Value(0)).current;

    const toggleMenu = () => {
        const toValue = isExpanded ? 0 : 1;
        Animated.spring(menuAnimation, {
            toValue,
            useNativeDriver: false,
            friction: 8,
        }).start();
        setIsExpanded(!isExpanded);
    };

    const handleNavigate = (screen: 'Home' | 'Explore' | 'Library') => {
        onNavigate(screen);
        toggleMenu();
    };

    const panResponder = useMemo(() =>
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: () => {
                pan.setOffset({
                    x: (pan.x as any)._value,
                    y: (pan.y as any)._value,
                });
                pan.setValue({ x: 0, y: 0 });

                // Store initial state and close if expanded to avoid jump glitches
                wasExpandedRef.current = isExpanded;
                if (isExpanded) {
                    toggleMenu();
                }
            },
            onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
                useNativeDriver: false,
            }),
            onPanResponderRelease: (_, gesture) => {
                pan.flattenOffset();

                // Snap to edges
                const currentX = (pan.x as any)._value;
                const currentY = (pan.y as any)._value;

                let finalX = currentX;
                let finalY = currentY;

                // Keep within bounds
                if (currentX < 20) finalX = 20;
                if (currentX > SCREEN_WIDTH - BUTTON_SIZE - 20) finalX = SCREEN_WIDTH - BUTTON_SIZE - 20;
                if (currentY < 60) finalY = 60;
                if (currentY > SCREEN_HEIGHT - BUTTON_SIZE - 100) finalY = SCREEN_HEIGHT - BUTTON_SIZE - 100;

                // Determine side automatically
                if (finalX > SCREEN_WIDTH / 2) {
                    setContentSide('left');
                } else {
                    setContentSide('right');
                }

                Animated.spring(pan, {
                    toValue: { x: finalX, y: finalY },
                    useNativeDriver: false,
                    friction: 7,
                }).start();

                // If barely moved and wasn't expanded at start (or we closed it and want to re-open? No, tap toggles)
                // If it was expanded, we closed it in grant. If it's a tap, we should leave it closed?
                // Logic: 
                // Expanded -> Grant (Close) -> Release (Tap) -> ?
                // If I tap to close: Expanded -> Grant(Close) -> Closed. Correct.
                // If I tap to open: Closed -> Grant(No op) -> Release (Tap) -> Open. Correct.
                // So if wasExpanded is true, we already closed it. Do nothing.
                // If wasExpanded is false, we open it.
                if (Math.abs(gesture.dx) < 5 && Math.abs(gesture.dy) < 5) {
                    if (!wasExpandedRef.current) {
                        toggleMenu();
                    }
                }
            },
        }), [isExpanded, toggleMenu, pan] // Dependencies for useMemo
    );

    const menuItems = [
        { name: 'Home', icon: Home },
        { name: 'Explore', icon: Compass },
        { name: 'Library', icon: FolderHeart },
    ];

    return (
        <>
            {/* Menu Items */}
            {isExpanded && (
                <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                    {menuItems.map((item, index) => {
                        const angle = (Math.PI / 2 / (menuItems.length - 1)) * index - Math.PI / 4;
                        const distance = 80;

                        const direction = contentSide === 'left' ? -1 : 1;
                        const translateX = menuAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, Math.cos(angle) * distance * direction],
                        });

                        const translateY = menuAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, Math.sin(angle) * distance],
                        });

                        const scale = menuAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, 1],
                        });

                        const IconComponent = item.icon;
                        const isActive = currentScreen === item.name;

                        return (
                            <Animated.View
                                key={item.name}
                                style={[
                                    styles.menuItem,
                                    {
                                        transform: [
                                            { translateX: Animated.add(pan.x, translateX) },
                                            { translateY: Animated.add(pan.y, translateY) },
                                            { scale },
                                        ],
                                    },
                                ]}
                            >
                                <TouchableOpacity
                                    onPress={() => handleNavigate(item.name as any)}
                                    style={[
                                        styles.menuButton,
                                        {
                                            backgroundColor: isActive ? theme.colors.primary : theme.colors.glass,
                                            borderColor: isActive ? theme.colors.primary : 'rgba(255,255,255,0.1)',
                                        },
                                    ]}
                                    activeOpacity={0.8}
                                >
                                    <IconComponent
                                        color={isActive ? '#fff' : theme.colors.text}
                                        size={22}
                                        strokeWidth={2}
                                    />
                                </TouchableOpacity>
                                <Text
                                    variant="caption"
                                    style={[
                                        styles.menuLabel,
                                        { color: theme.colors.text, backgroundColor: theme.colors.glass }
                                    ]}
                                >
                                    {item.name}
                                </Text>
                            </Animated.View>
                        );
                    })}
                </View>
            )}

            {/* Main FAB */}
            <Animated.View
                style={[
                    styles.fab,
                    {
                        transform: [{ translateX: pan.x }, { translateY: pan.y }],
                        backgroundColor: theme.colors.primary,
                    },
                ]}
                {...panResponder.panHandlers}
            >
                <TouchableOpacity
                    onPress={toggleMenu}
                    style={styles.fabButton}
                    activeOpacity={0.9}
                >
                    <Animated.View
                        style={{
                            transform: [
                                {
                                    rotate: menuAnimation.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: ['0deg', '180deg'],
                                    }),
                                },
                            ],
                        }}
                    >
                        {isExpanded ? (
                            <X color="#fff" size={28} strokeWidth={2.5} />
                        ) : (
                            <Menu color="#fff" size={28} strokeWidth={2.5} />
                        )}
                    </Animated.View>
                </TouchableOpacity>
            </Animated.View>
        </>
    );
};

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
        borderRadius: BUTTON_SIZE / 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    fabButton: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    menuItem: {
        position: 'absolute',
        alignItems: 'center',
    },
    menuButton: {
        width: MENU_ITEM_SIZE,
        height: MENU_ITEM_SIZE,
        borderRadius: MENU_ITEM_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    menuLabel: {
        marginTop: 4,
        fontSize: 10,
        fontWeight: '600',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        overflow: 'hidden',
    },
});
