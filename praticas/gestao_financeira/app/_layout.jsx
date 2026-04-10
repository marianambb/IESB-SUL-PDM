import { StatusBar } from "expo-status-bar"
import { Stack } from "expo-router"
import { colors } from "../constants/colors"

export default function RootLayout() {
  return (
    <>
      <StatusBar backgroundColor={colors.primary} style="light"/>
      <Stack>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  )
}