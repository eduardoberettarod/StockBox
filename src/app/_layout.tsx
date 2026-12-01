import { View } from "react-native";
import { Suspense } from "react";

import { Stack } from "expo-router";
import { SQLiteProvider } from 'expo-sqlite'
import { useFonts } from "expo-font";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { migrate } from "@/database/migrate";
import { colors } from "@/theme/colors";
import { fontAssets } from "@/theme/fonts";
import { AlertProvider } from "@/contexts/AlertContext";

//components
import Loading from "@/components/Loading";
import TabBar from "@/components/TabBar";
import NotificationsBootstrap from "@/components/NotificationsBootstrap";

export default function Layout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);

  if (fontError) {
    throw fontError;
  }

  if (!fontsLoaded) {
    return <Loading />;
  }

  return (
    <Suspense fallback={<Loading />}>
      <KeyboardProvider>
        <SQLiteProvider
          databaseName='stockbox.db'
          onInit={migrate}
          useSuspense
        >
          <AlertProvider>
            <View style={{ flex: 1, backgroundColor: colors.black }}>
              <Stack screenOptions={{
                headerShown: false,
                statusBarHidden: true,
                contentStyle: { backgroundColor: colors.black }
              }} />
              <TabBar />
              <NotificationsBootstrap />
            </View>
          </AlertProvider>
        </SQLiteProvider>
      </KeyboardProvider>
    </Suspense>
  )
}