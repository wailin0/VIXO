import React from 'react';
import {
    Modal,
    View,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { Text } from './Text';
import { X } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';
import type { VixoProcessResponse } from '../api/vixo';

export interface FormatOption {
    id: string;
    label: string;
    description: string;
    formatId?: string; // for API format param
}

// Preset options (video + audio only)
const PRESET_OPTIONS: FormatOption[] = [
    { id: 'best', label: 'Best quality', description: 'MP4 video + audio', formatId: 'best' },
];

interface DownloadFormatModalProps {
    visible: boolean;
    onClose: () => void;
    processData: VixoProcessResponse | null;
    loading: boolean;
    onSelectFormat: (formatId: string, container: string) => void;
}

function formatOptionLabel(f: VixoProcessResponse['formats'][0]): string {
    const parts: string[] = [];
    if (f.quality && f.quality !== 'audio') parts.push(f.quality);
    parts.push(f.container.toUpperCase());
    if (f.hasVideo && f.hasAudio) parts.push('video+audio');
    else if (f.hasVideo) parts.push('video only');
    else if (f.hasAudio) parts.push('audio only');
    return parts.join(' • ');
}

export const DownloadFormatModal = ({
    visible,
    onClose,
    processData,
    loading,
    onSelectFormat,
}: DownloadFormatModalProps) => {
    const { theme } = useTheme();

    const handleSelect = (opt: FormatOption) => {
        const formatInfo = processData?.formats?.find((f) => f.formatId === opt.formatId);
        const container = formatInfo?.container ?? 'mp4';
        onSelectFormat(opt.formatId ?? 'best', container);
        onClose();
    };

    return (
        <Modal visible={visible} transparent animationType="slide">
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <View
                    style={[styles.content, { backgroundColor: theme.colors.surface }]}
                    onStartShouldSetResponder={() => true}
                >
                    <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
                        <Text variant="h3">Select format</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <X size={24} color={theme.colors.text} />
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <View style={styles.loading}>
                            <ActivityIndicator size="large" color={theme.colors.primary} />
                            <Text variant="body" color={theme.colors.textSecondary} style={{ marginTop: 12 }}>
                                Loading formats...
                            </Text>
                        </View>
                    ) : (
                        <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
                            <Text variant="caption" color={theme.colors.textSecondary} style={styles.sectionLabel}>
                                Recommended
                            </Text>
                            {PRESET_OPTIONS.map((opt) => (
                                <TouchableOpacity
                                    key={opt.id}
                                    style={[styles.option, { backgroundColor: theme.colors.background }]}
                                    onPress={() => handleSelect(opt)}
                                    activeOpacity={0.7}
                                >
                                    <Text variant="body" style={{ fontWeight: '600' }}>{opt.label}</Text>
                                    <Text variant="caption" color={theme.colors.textSecondary}>{opt.description}</Text>
                                </TouchableOpacity>
                            ))}

                            {processData?.formats && processData.formats.length > 0 && (
                                <>
                                    <Text variant="caption" color={theme.colors.textSecondary} style={[styles.sectionLabel, { marginTop: 16 }]}>
                                        All formats
                                    </Text>
                                    {processData.formats.map((f) => {
                                        const opt = {
                                            id: f.formatId,
                                            label: formatOptionLabel(f),
                                            description: `${f.container}`,
                                            formatId: f.formatId,
                                        };
                                        return (
                                            <TouchableOpacity
                                                key={f.formatId}
                                                style={[styles.option, { backgroundColor: theme.colors.background }]}
                                                onPress={() => handleSelect(opt)}
                                                activeOpacity={0.7}
                                            >
                                                <Text variant="body" style={{ fontWeight: '600' }}>{opt.label}</Text>
                                                <Text variant="caption" color={theme.colors.textSecondary}>{opt.description}</Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </>
                            )}
                        </ScrollView>
                    )}
                </View>
            </TouchableOpacity>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    content: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '70%',
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
    },
    closeBtn: {
        padding: 4,
    },
    loading: {
        padding: 40,
        alignItems: 'center',
    },
    list: {
        maxHeight: 400,
    },
    listContent: {
        padding: 16,
    },
    sectionLabel: {
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    option: {
        padding: 14,
        borderRadius: 12,
        marginBottom: 8,
    },
});
