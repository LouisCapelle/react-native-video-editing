/* eslint-disable react-native/no-color-literals */
import { VideoView, useVideoPlayer } from "expo-video";
import React from "react";
import { StyleSheet, View } from "react-native";

interface VideoPlayerProps {
  uri: string;
}

export function VideoPlayer({ uri }: VideoPlayerProps) {
  const player = useVideoPlayer(uri, (player) => {
    player.loop = true;
    player.play();
  });

  return (
    <View style={styles.videoContainer}>
      <VideoView
        style={styles.video}
        player={player}
        allowsFullscreen
        allowsPictureInPicture
      />
    </View>
  );
}

const styles = StyleSheet.create({
  video: {
    height: "100%",
    width: "100%",
  },
  videoContainer: {
    aspectRatio: 16 / 9,
    backgroundColor: "#000000",
    borderRadius: 12,
    overflow: "hidden",
  },
});
