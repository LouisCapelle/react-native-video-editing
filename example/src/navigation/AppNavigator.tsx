import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { HomeScreen } from "../screens/HomeScreen";
import { VideoEditorScreen } from "../screens/VideoEditorScreen";

export type RootStackParamList = {
  Home: undefined;
  VideoEditor: undefined;
  AdvancedMixer: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: {
          backgroundColor: "#6200EE",
        },
        headerTintColor: "#fff",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Video Editing Tools" }}
      />
      <Stack.Screen
        name="VideoEditor"
        component={VideoEditorScreen}
        options={{ title: "Video Editor" }}
      />
    </Stack.Navigator>
  );
}
