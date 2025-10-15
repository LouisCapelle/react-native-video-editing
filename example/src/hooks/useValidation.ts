import { useEffect, useState } from "react";

interface ValidationParams {
  startTime: string;
  endTime: string;
  audioStartOffset: string;
  audioDuration: string;
  fadeInDuration: string;
  fadeOutDuration: string;
  videoDuration: number | null;
}

export function useValidation(params: ValidationParams) {
  const [validationMessage, setValidationMessage] = useState<string>("");
  const [isValid, setIsValid] = useState<boolean>(true);

  useEffect(() => {
    if (!params.videoDuration) {
      setValidationMessage("");
      setIsValid(true);
      return;
    }

    const start = parseFloat(params.startTime) || 0;
    const end = parseFloat(params.endTime) || params.videoDuration;
    const offset = parseFloat(params.audioStartOffset) || 0;
    const duration = parseFloat(params.audioDuration) || 0;
    const fadeIn = parseFloat(params.fadeInDuration) || 0;
    const fadeOut = parseFloat(params.fadeOutDuration) || 0;

    // Validate time ranges
    if (start < 0) {
      setValidationMessage("❌ Start time cannot be negative");
      setIsValid(false);
      return;
    }

    if (start >= params.videoDuration) {
      setValidationMessage(
        `❌ Start time (${start}s) must be less than video duration (${params.videoDuration.toFixed(
          1
        )}s)`
      );
      setIsValid(false);
      return;
    }

    if (end <= start) {
      setValidationMessage(
        `❌ End time (${end}s) must be greater than start time (${start}s)`
      );
      setIsValid(false);
      return;
    }

    if (end > params.videoDuration) {
      setValidationMessage(
        `❌ End time (${end}s) exceeds video duration (${params.videoDuration.toFixed(
          1
        )}s)`
      );
      setIsValid(false);
      return;
    }

    if (offset < 0) {
      setValidationMessage("❌ Audio offset cannot be negative");
      setIsValid(false);
      return;
    }

    if (fadeIn < 0 || fadeOut < 0) {
      setValidationMessage("❌ Fade durations cannot be negative");
      setIsValid(false);
      return;
    }

    const requiredDuration = end - start;
    if (fadeIn + fadeOut > requiredDuration) {
      setValidationMessage(
        `❌ Fade durations (${
          fadeIn + fadeOut
        }s) exceed audio insertion duration (${requiredDuration.toFixed(1)}s)`
      );
      setIsValid(false);
      return;
    }

    // All validations passed
    setValidationMessage(
      `✅ Valid configuration. Audio will play from ${start}s to ${end}s (${requiredDuration.toFixed(
        1
      )}s duration)`
    );
    setIsValid(true);
  }, [
    params.startTime,
    params.endTime,
    params.audioStartOffset,
    params.audioDuration,
    params.fadeInDuration,
    params.fadeOutDuration,
    params.videoDuration,
  ]);

  return { validationMessage, isValid };
}

