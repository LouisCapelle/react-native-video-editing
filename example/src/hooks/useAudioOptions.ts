import { useState } from "react";
import type { AudioTrackOptions } from "react-native-video-editing";

export function useAudioOptions() {
  const [audioUri, setAudioUri] = useState<string>(
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  );
  const [volume, setVolume] = useState<string>("100");
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [audioStartOffset, setAudioStartOffset] = useState<string>("");
  const [audioDuration, setAudioDuration] = useState<string>("");
  const [fadeInDuration, setFadeInDuration] = useState<string>("");
  const [fadeOutDuration, setFadeOutDuration] = useState<string>("");
  const [loop, setLoop] = useState<boolean>(false);
  const [replaceOriginalAudio, setReplaceOriginalAudio] =
    useState<boolean>(false);

  const buildAudioTrackOptions = (): AudioTrackOptions => {
    const volumeValue = parseFloat(volume) / 100 || 1.0;
    const audioTrackOptions: AudioTrackOptions = {
      audioUri: audioUri,
      volume: Math.max(0, Math.min(1, volumeValue)),
      replaceOriginalAudio: replaceOriginalAudio,
      loop: loop,
    };

    if (startTime) {
      audioTrackOptions.startTime = parseFloat(startTime);
    }
    if (endTime) {
      audioTrackOptions.endTime = parseFloat(endTime);
    }
    if (audioStartOffset) {
      audioTrackOptions.audioStartOffset = parseFloat(audioStartOffset);
    }
    if (audioDuration) {
      audioTrackOptions.audioDuration = parseFloat(audioDuration);
    }
    if (fadeInDuration) {
      audioTrackOptions.fadeInDuration = parseFloat(fadeInDuration);
    }
    if (fadeOutDuration) {
      audioTrackOptions.fadeOutDuration = parseFloat(fadeOutDuration);
    }

    return audioTrackOptions;
  };

  return {
    audioUri,
    volume,
    startTime,
    endTime,
    audioStartOffset,
    audioDuration,
    fadeInDuration,
    fadeOutDuration,
    loop,
    replaceOriginalAudio,
    setAudioUri,
    setVolume,
    setStartTime,
    setEndTime,
    setAudioStartOffset,
    setAudioDuration,
    setFadeInDuration,
    setFadeOutDuration,
    setLoop,
    setReplaceOriginalAudio,
    buildAudioTrackOptions,
  };
}

