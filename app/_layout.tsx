import { Stack } from 'expo-router';

export default function RootLayout() {
    return (
        <Stack>
            <Stack.Screen
                name="index"
                options={{
                    headerShown: false,
                }}
            />
            <Stack.Screen
                name="games/music-math"
                options={{
                    headerBackTitle: 'Games',
                }}
            />
            <Stack.Screen
                name="games/interval-math"
                options={{
                    headerBackTitle: 'Games',
                }}
            />
            <Stack.Screen
                name="games/interval-ear-trainer"
                options={{
                    headerBackTitle: 'Games',
                }}
            />
            <Stack.Screen
                name="games/mode-ear-trainer"
                options={{
                    headerBackTitle: 'Games',
                }}
            />
            <Stack.Screen
                name="games/chord-ear-trainer"
                options={{
                    headerBackTitle: 'Games',
                }}
            />
            <Stack.Screen
                name="games/note-reading"
                options={{
                    headerBackTitle: 'Games',
                }}
            />
            <Stack.Screen
                name="games/chord-progression-ear"
                options={{
                    headerBackTitle: 'Games',
                }}
            />
            <Stack.Screen
                name="games/circle-of-fifths"
                options={{
                    headerBackTitle: 'Games',
                }}
            />
            <Stack.Screen
                name="games/chord-builder"
                options={{
                    headerBackTitle: 'Games',
                }}
            />
        </Stack>
    );
}
