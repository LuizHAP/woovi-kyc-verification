"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, CircleCheck, Info, RefreshCw, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FileUpload } from "@/components/ui/file-upload";
import { ObjectUrlImage } from "@/components/ui/object-url-image";
import { Spinner } from "@/components/ui/spinner";
import { useCamera } from "@/hooks/use-camera";
import { useLiveness } from "@/hooks/use-liveness";
import { useTranslation } from "@/i18n/use-translation";
import { IMAGE_KINDS, type AttachedFile } from "@/lib/validation/file";
import { selfieSchema, type SelfieInput, type SelfieValues } from "@/lib/validation/selfie";
import { KycStep } from "../kyc-step";
import { LivenessGuide } from "../liveness-guide";
import { useMultiStepForm } from "../use-multi-step-form";

const TIPS = ["face", "light", "accessories", "look"] as const;
const CAMERA_PROBLEMS = ["denied", "unavailable", "busy"] as const;

function toAttached(file: File): AttachedFile {
  return { file, name: file.name, size: file.size, kind: "jpeg" };
}

export function SelfieStep() {
  const { t } = useTranslation();
  const { state, completeStep } = useMultiStepForm();
  const camera = useCamera();
  const { status: cameraStatus, attachVideo, stop: stopCamera } = camera;
  const [captured, setCaptured] = useState<File | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, submitCount },
  } = useForm<SelfieInput, unknown, SelfieValues>({
    resolver: zodResolver(selfieSchema),
    defaultValues: state.data.selfie ?? { selfie: null, source: "camera" },
  });
  const selfie = useWatch({ control, name: "selfie" });
  const cameraProblem = CAMERA_PROBLEMS.find((problem) => problem === cameraStatus);
  const liveness = useLiveness({
    video,
    active: cameraStatus === "live" && !captured && !selfie,
    onPassed: () => void captureFrame(),
  });
  const trackingUnavailable = liveness.status === "unavailable";
  const cameraOn = (cameraStatus === "live" || cameraStatus === "starting") && !trackingUnavailable;

  useEffect(() => {
    if (trackingUnavailable) stopCamera();
  }, [trackingUnavailable, stopCamera]);

  const attachPreview = useCallback(
    (element: HTMLVideoElement | null) => {
      attachVideo(element);
      setVideo(element);
    },
    [attachVideo],
  );

  async function captureFrame() {
    const file = await camera.capture();
    if (file) setCaptured(file);
  }

  function acceptPhoto(photo: File) {
    setValue("selfie", toAttached(photo), { shouldValidate: true });
    setValue("source", "camera");
    setCaptured(null);
    camera.stop();
  }

  function retake() {
    setValue("selfie", null);
    setCaptured(null);
    if (!cameraOn && !showUpload) void camera.start();
  }

  const error = errors.selfie?.message ? t(errors.selfie.message) : undefined;

  return (
    <KycStep
      step="selfie"
      onSubmit={handleSubmit((values) => completeStep("selfie", values))}
      showErrorSummary={submitCount > 0 && Boolean(error)}
    >
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="flex flex-col gap-3">
          {selfie ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border bg-muted/40 p-6 text-center">
              <ObjectUrlImage file={selfie.file} alt={t("selfie.previewAlt")} className="size-32 rounded-full border-4 border-card object-cover shadow-md" />
              <p className="flex items-center gap-1.5 text-sm font-medium text-success">
                <CircleCheck aria-hidden="true" className="size-4" />
                {t("selfie.confirmed")}
              </p>
              <Button type="button" variant="secondary" onClick={retake}>
                <RefreshCw aria-hidden="true" />
                {t("selfie.retake")}
              </Button>
            </div>
          ) : captured ? (
            <div className="flex flex-col gap-3">
              <ObjectUrlImage file={captured} alt={t("selfie.previewAlt")} className="aspect-[9/10] w-full rounded-xl object-cover" />
              <Button type="button" onClick={() => acceptPhoto(captured)}>
                {t("selfie.usePhoto")}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setCaptured(null)}>
                {t("selfie.retake")}
              </Button>
            </div>
          ) : cameraOn ? (
            <div className="flex flex-col gap-3">
              <div className="relative aspect-[9/10] w-full overflow-hidden rounded-xl bg-neutral-900">
                <video ref={attachPreview} aria-label={t("selfie.liveLabel")} autoPlay muted playsInline className="size-full -scale-x-100 object-cover" />
                {cameraStatus === "live" && <LivenessGuide status={liveness.status} state={liveness.state} reading={liveness.reading} />}
                {cameraStatus === "starting" && (
                  <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-white">
                    <Spinner aria-hidden="true" />
                    {t("selfie.starting")}
                  </div>
                )}
              </div>
              {liveness.state?.phase === "failed" && (
                <Button type="button" onClick={liveness.restart}>
                  <RefreshCw aria-hidden="true" />
                  {t("liveness.tryAgain")}
                </Button>
              )}
            </div>
          ) : showUpload || cameraProblem || trackingUnavailable ? (
            <div className="flex flex-col gap-3">
              {trackingUnavailable && (
                <Alert variant="warning">
                  <TriangleAlert aria-hidden="true" />
                  <AlertTitle>{t("liveness.unavailable.title")}</AlertTitle>
                  <AlertDescription>{t("liveness.unavailable.body")}</AlertDescription>
                </Alert>
              )}
              {cameraProblem && (
                <Alert variant="warning">
                  <TriangleAlert aria-hidden="true" />
                  <AlertTitle>{t(`selfie.${cameraProblem}.title`)}</AlertTitle>
                  <AlertDescription>{t(`selfie.${cameraProblem}.body`)}</AlertDescription>
                </Alert>
              )}
              <FileUpload
                id="selfie-upload"
                label={t("selfie.uploadLabel")}
                accept={IMAGE_KINDS}
                capture="user"
                value={null}
                error={error}
                onChange={(file) => {
                  setValue("selfie", file, { shouldValidate: true });
                  setValue("source", "upload");
                }}
              />
              {cameraProblem !== "unavailable" && !trackingUnavailable && (
                <Button type="button" variant="secondary" onClick={() => void camera.start()}>
                  <Camera aria-hidden="true" />
                  {t("selfie.enableCamera")}
                </Button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex aspect-[9/10] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-input bg-muted/40 p-6 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-card text-primary shadow-sm">
                  <Camera aria-hidden="true" className="size-7" />
                </span>
              </div>
              <Button type="button" onClick={() => void camera.start()}>
                <Camera aria-hidden="true" />
                {t("selfie.enableCamera")}
              </Button>
              <Button type="button" variant="link" onClick={() => setShowUpload(true)}>
                {t("selfie.uploadInstead")}
              </Button>
            </div>
          )}
          {error && !(showUpload || cameraProblem || trackingUnavailable) && <p className="text-sm font-medium text-destructive">{error}</p>}
        </div>

        <div className="flex flex-col gap-4">
          <Alert variant="info" role="note">
            <Info aria-hidden="true" />
            <AlertTitle>{t("selfie.instructionsTitle")}</AlertTitle>
            <AlertDescription>
              <ul className="mt-1 flex list-disc flex-col gap-1.5 pl-4">
                {TIPS.map((tip) => (
                  <li key={tip}>{t(`selfie.tips.${tip}`)}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </KycStep>
  );
}
