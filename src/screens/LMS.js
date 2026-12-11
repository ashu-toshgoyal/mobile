
import React from 'react';

import {
    View,
    StyleSheet,
    Pressable,
    ActivityIndicator,
    ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { C } from '../theme';
import { NovaText, haptic } from '../ui';

export default function LMS({
    data,
    syncing,
    error,
    onSync,
    disabled,
}) {

    const connected = !!data?.authenticated;

    return (
        <ScrollView
            style={s.container}
            contentContainerStyle={s.content}
            showsVerticalScrollIndicator={false}
        >

            <View style={s.header}>

                <View style={{ flex: 1 }}>

                    <NovaText
                        size={11}
                        weight="semibold"
                        color={C.muted}
                        style={{ letterSpacing: 1.6 }}
                    >
                        ACADEMIC WORKSPACE
                    </NovaText>

                    <NovaText
                        size={36}
                        weight="extraBold"
                        style={s.heading}
                    >
                        Academics.
                    </NovaText>

                    <NovaText
                        size={13}
                        color={C.muted}
                    >
                        Odd semester · 2026–2027
                    </NovaText>

                </View>

                <Pressable
                    disabled={syncing || disabled}
                    style={s.refresh}
                    onPress={() => {
                        haptic.selection();
                        onSync?.();
                    }}
                >

                    {syncing ? (
                        <ActivityIndicator color={C.primary} />
                    ) : (
                        <Ionicons
                            name="refresh-outline"
                            size={23}
                            color={C.primary}
                        />
                    )}

                </Pressable>

            </View>

            <View style={s.statusRow}>

                <View
                    style={[
                        s.dot,
                        {
                            backgroundColor: connected
                                ? '#659B76'
                                : '#A5A5A5',
                        },
                    ]}
                />

                <NovaText size={12} color={C.muted}>
                    {syncing
                        ? 'Synchronising LMS…'
                        : connected
                            ? 'Connected to LMS'
                            : 'Not connected'}
                </NovaText>

            </View>

            <View style={s.panel}>

                <View style={s.panelTop}>

                    <NovaText
                        size={11}
                        weight="semibold"
                        color={C.muted}
                    >
                        LMS / CONNECTION
                    </NovaText>

                    <Ionicons
                        name="arrow-up-right-box-outline"
                        size={21}
                        color={C.muted}
                    />

                </View>

                <View style={s.iconWrap}>

                    <Ionicons
                        name={
                            connected
                                ? 'checkmark-circle-outline'
                                : 'book-outline'
                        }
                        size={38}
                        color={C.primary}
                    />

                </View>

                <NovaText
                    size={27}
                    weight="bold"
                    style={{ letterSpacing: -1 }}
                >
                    {syncing
                        ? 'Connecting…'
                        : connected
                            ? 'You’re connected.'
                            : 'Connect your LMS.'}
                </NovaText>

                <NovaText
                    size={14}
                    color={C.muted}
                    style={s.description}
                >
                    {connected
                        ? 'Nova successfully authenticated with your academic workspace.'
                        : 'Access your assignments using your existing Amizone account. No separate login required.'}
                </NovaText>

                {!!error && (

                    <View style={s.errorBox}>

                        <Ionicons
                            name="alert-circle-outline"
                            size={20}
                            color={C.red}
                        />

                        <NovaText
                            size={13}
                            color={C.red}
                            style={{ flex: 1 }}
                        >
                            {error}
                        </NovaText>

                    </View>

                )}

                <Pressable
                    accessibilityRole="button"
                    disabled={syncing || disabled}
                    onPress={() => {
                        haptic.selection();
                        onSync?.();
                    }}
                    style={({ pressed }) => [
                        s.button,
                        {
                            opacity:
                                syncing || disabled
                                    ? 0.5
                                    : pressed
                                        ? 0.8
                                        : 1,
                        },
                    ]}
                >

                    {syncing ? (

                        <ActivityIndicator
                            color={C.inverse}
                        />

                    ) : (

                        <>
                            <NovaText
                                color={C.inverse}
                                weight="semibold"
                                size={15}
                            >
                                {connected
                                    ? 'Reconnect LMS'
                                    : 'Connect LMS'}
                            </NovaText>

                            <Ionicons
                                name="arrow-forward"
                                size={19}
                                color={C.inverse}
                            />
                        </>

                    )}

                </Pressable>

                {!!disabled && !syncing && (

                    <NovaText
                        color={C.muted}
                        size={12}
                        style={{ marginTop: 12 }}
                    >
                        Attendance synchronisation is running.
                    </NovaText>

                )}

            </View>

            {connected && (

                <View style={s.details}>

                    <NovaText
                        size={12}
                        weight="semibold"
                        color={C.muted}
                    >
                        CONNECTION DETAILS
                    </NovaText>

                    <View style={s.detailRow}>

                        <NovaText size={13}>
                            Authentication
                        </NovaText>

                        <NovaText
                            size={13}
                            color="#659B76"
                        >
                            Successful
                        </NovaText>

                    </View>

                    <View style={s.detailRow}>

                        <NovaText size={13}>
                            Platform
                        </NovaText>

                        <NovaText
                            size={13}
                            color={C.muted}
                        >
                            Moodle
                        </NovaText>

                    </View>

                    <View style={s.detailRow}>

                        <NovaText size={13}>
                            Last connected
                        </NovaText>

                        <NovaText
                            size={12}
                            color={C.muted}
                        >
                            {data.syncedAt
                                ? new Date(data.syncedAt)
                                    .toLocaleString()
                                : 'Just now'}
                        </NovaText>

                    </View>

                    <NovaText
                        size={12}
                        color={C.muted}
                        style={{ marginTop: 15 }}
                    >
                        Assignment extraction will be enabled
                        in the next development stage.
                    </NovaText>

                </View>

            )}

            <View style={s.footer}>

                <Ionicons
                    name="shield-checkmark-outline"
                    color={C.muted}
                    size={15}
                />

                <NovaText
                    size={11}
                    color={C.muted}
                >
                    Authenticated securely through Amizone
                </NovaText>

            </View>

        </ScrollView>
    );
}

const s = StyleSheet.create({

    container: {
        flex: 1,
    },

    content: {
        padding: 22,
        paddingBottom: 30,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },

    heading: {
        letterSpacing: -1.8,
        marginTop: 7,
        marginBottom: 4,
    },

    refresh: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: C.surface,
        borderWidth: 1,
        borderColor: C.line,
        alignItems: 'center',
        justifyContent: 'center',
    },

    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        marginTop: 16,
        marginBottom: 26,
    },

    dot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },

    panel: {
        padding: 23,
        borderRadius: 26,
        backgroundColor: C.surface,
        borderWidth: 1,
        borderColor: C.line,
    },

    panelTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    iconWrap: {
        width: 74,
        height: 74,
        borderRadius: 24,
        backgroundColor: C.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 28,
        marginBottom: 22,
    },

    description: {
        lineHeight: 22,
        marginTop: 12,
        marginBottom: 26,
    },

    button: {
        minHeight: 55,
        borderRadius: 17,
        backgroundColor: C.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: 15,
    },

    errorBox: {
        backgroundColor: C.redSoft,
        borderRadius: 13,
        padding: 13,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 15,
    },

    details: {
        marginTop: 30,
    },

    detailRow: {
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: C.line,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 7,
        marginTop: 28,
    },

});
