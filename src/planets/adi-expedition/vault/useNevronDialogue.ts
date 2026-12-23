import { personalize } from "../../../app/profile";
import { useEffect, useRef, useState } from "react";
import { vaultAudioConfig } from "./vaultAudio";
import { vaultDialogue } from "./vaultDialogue";

type DialoguePhase =
  | "idle"
  | "firstLinePlaying"
  | "awaitingAniReply"
  | "finalLinePlaying"
  | "completed";

type FinalPlaybackMode = "initial" | "replay";

export function useNevronDialogue(recipientName: string) {
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [talkCount, setTalkCount] = useState(0);
  const [dialoguePhase, setDialoguePhase] = useState<DialoguePhase>("idle");
  const [finalReplayCount, setFinalReplayCount] = useState(0);
  const firstLineAudioRef = useRef<HTMLAudioElement | null>(null);
  const finalLineAudioRef = useRef<HTMLAudioElement | null>(null);
  const finalPlaybackModeRef = useRef<FinalPlaybackMode>("initial");
  const finalLineStartDelayRef = useRef<number | null>(null);
  const isTalking = dialoguePhase === "firstLinePlaying" || dialoguePhase === "finalLinePlaying";
  const canReplyAsAni = dialoguePhase === "awaitingAniReply";
  const canReplayFinalLine = dialoguePhase === "completed";

  const startFinalLine = (mode: FinalPlaybackMode) => {
    const finalAudio = finalLineAudioRef.current;
    if (!finalAudio) {
      setActionMessage("Nevron sin siste lyd mangler. Legg inn nevron2.mp3.");
      return;
    }

    finalPlaybackModeRef.current = mode;
    setDialoguePhase("finalLinePlaying");
    setActionMessage(
      mode === "initial"
        ? `Nevron:\n${vaultDialogue.finalLine}`
        : `Nevron (siste replikk, igjen):\n${vaultDialogue.finalLine}`
    );
    finalAudio.currentTime = 0;
    const playPromise = finalAudio.play();

    if (playPromise) {
      playPromise.catch(() => {
        if (mode === "replay") {
          setDialoguePhase("completed");
          setActionMessage("Kunne ikke spille siste replikk pa nytt akkurat na.");
          return;
        }

        setDialoguePhase("awaitingAniReply");
        setActionMessage("Kunne ikke spille siste replikk. Sjekk nevron2.mp3.");
      });
    }
  };

  const startFirstLine = () => {
    const firstAudio = firstLineAudioRef.current;
    if (!firstAudio) {
      setActionMessage("Nevron sin forste lyd mangler. Legg inn nevron1.mp3.");
      return;
    }

    setDialoguePhase("firstLinePlaying");
    setActionMessage(`Nevron:\n${vaultDialogue.firstLine}`);
    setTalkCount((previous) => previous + 1);
    firstAudio.currentTime = 0;
    const playPromise = firstAudio.play();

    if (playPromise) {
      playPromise.catch(() => {
        setDialoguePhase("idle");
        setActionMessage("Kunne ikke spille forste replikk. Sjekk nevron1.mp3.");
      });
    }
  };

  const handleKillChoice = () => {
    setActionMessage("Nei, du kan ikke drepe Nevron.");
  };

  const handleTalkChoice = () => {
    if (isTalking) {
      setActionMessage("Vent til Nevron er ferdig med a snakke.");
      return;
    }

    if (dialoguePhase === "awaitingAniReply") {
      setActionMessage(personalize("Ani ma svare for Nevron kan fortsette."));
      return;
    }

    if (dialoguePhase === "completed") {
      startFinalLine("replay");
      return;
    }

    startFirstLine();
  };

  const handleAniReply = () => {
    if (dialoguePhase !== "awaitingAniReply") {
      return;
    }

    setActionMessage(`${recipientName}: ${vaultDialogue.aniReply}`);

    if (finalLineStartDelayRef.current !== null) {
      window.clearTimeout(finalLineStartDelayRef.current);
    }

    finalLineStartDelayRef.current = window.setTimeout(() => {
      startFinalLine("initial");
      finalLineStartDelayRef.current = null;
    }, 450);
  };

  useEffect(() => {
    const firstAudio = new Audio(vaultAudioConfig.firstLinePath);
    firstAudio.preload = "auto";
    firstLineAudioRef.current = firstAudio;

    const finalAudio = new Audio(vaultAudioConfig.finalLinePath);
    finalAudio.preload = "auto";
    finalLineAudioRef.current = finalAudio;

    const handleFirstLineEnded = () => {
      setDialoguePhase("awaitingAniReply");
      setActionMessage(personalize("Ani, svar Nevron enkelt for han fortsetter."));
    };

    const handleFirstLineError = () => {
      setDialoguePhase("idle");
      setActionMessage("Kunne ikke laste forste replikk. Sjekk nevron1.mp3.");
    };

    const handleFinalLineEnded = () => {
      setDialoguePhase("completed");

      if (finalPlaybackModeRef.current === "replay") {
        setFinalReplayCount((previous) => previous + 1);
        setActionMessage("Nevron gjentok siste replikk. Du kan spille den igjen.");
        return;
      }

      setActionMessage("Nevron er ferdig. Siste replikk kan spilles igjen nar du vil.");
    };

    const handleFinalLineError = () => {
      if (finalPlaybackModeRef.current === "replay") {
        setDialoguePhase("completed");
        setActionMessage("Kunne ikke spille siste replikk pa nytt akkurat na.");
        return;
      }

      setDialoguePhase("awaitingAniReply");
      setActionMessage("Kunne ikke laste siste replikk. Sjekk nevron2.mp3.");
    };

    firstAudio.addEventListener("ended", handleFirstLineEnded);
    firstAudio.addEventListener("error", handleFirstLineError);
    finalAudio.addEventListener("ended", handleFinalLineEnded);
    finalAudio.addEventListener("error", handleFinalLineError);

    return () => {
      if (finalLineStartDelayRef.current !== null) {
        window.clearTimeout(finalLineStartDelayRef.current);
        finalLineStartDelayRef.current = null;
      }

      firstAudio.pause();
      firstAudio.removeEventListener("ended", handleFirstLineEnded);
      firstAudio.removeEventListener("error", handleFirstLineError);
      firstAudio.src = "";
      firstLineAudioRef.current = null;

      finalAudio.pause();
      finalAudio.removeEventListener("ended", handleFinalLineEnded);
      finalAudio.removeEventListener("error", handleFinalLineError);
      finalAudio.src = "";
      finalLineAudioRef.current = null;
    };
  }, []);

  return {
    actionMessage,
    talkCount,
    finalReplayCount,
    isTalking,
    canReplyAsAni,
    canReplayFinalLine,
    handleTalkChoice,
    handleKillChoice,
    handleAniReply,
    replayFinalLine: () => startFinalLine("replay")
  };
}
