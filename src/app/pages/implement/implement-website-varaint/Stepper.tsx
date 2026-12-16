// Import Dependencies
import clsx from "clsx";
import { HiCheck } from "react-icons/hi";

// Local Imports
import { StepKey, useImplementFormContext } from "./ImplementFormContext";
import { Step } from ".";

// ----------------------------------------------------------------------

interface StepperProps {
  steps: Step[];
  currentStep: number;
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  isEditMode?: boolean; // true hone par saare steps checked + clickable
}

export function Stepper({
  steps,
  currentStep,
  setCurrentStep,
  isEditMode = false,
}: StepperProps) {
  const implementFormCtx = useImplementFormContext();
  const stepStatus = implementFormCtx.state.stepStatus;
  const stepKeys = Object.keys(implementFormCtx.state.formData) as StepKey[];

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-175 px-4 py-2">
        <div className="relative flex items-start justify-between gap-3">
          {steps.map((step, i) => {
            const currentStepActualStatus = stepStatus[step.key];
            const leftSiblingStepKey = getLeftSiblingStep(step.key, stepKeys);

            // Edit mode: har step directly clickable
            // Create mode: sequential logic (pichla step done ho tabhi agla khule)
            const isDone = isEditMode ? true : currentStepActualStatus.isDone;

            const isClickable = isEditMode
              ? true
              : currentStepActualStatus.isDone ||
                (leftSiblingStepKey !== undefined &&
                  stepStatus[leftSiblingStepKey]?.isDone);

            return (
              <div
                key={step.key}
                className="relative z-10 flex flex-1 flex-col items-center"
              >
                {i < steps.length - 1 && (
                  <div
                    className={clsx(
                      "absolute top-5 left-1/2 h-[2px] w-full",
                      currentStep > i || isEditMode
                        ? "bg-primary-500"
                        : "dark:bg-dark-500 bg-gray-300",
                    )}
                  />
                )}
                <button
                  type="button"
                  onClick={
                    isClickable
                      ? () => currentStep !== i && setCurrentStep(i)
                      : undefined
                  }
                  disabled={!isClickable}
                  className={clsx(
                    "relative z-20 flex h-10 w-10 items-center justify-center rounded-full border font-medium transition-all",
                    currentStep === i
                      ? "bg-primary-500 border-primary-500 text-white"
                      : isDone
                        ? "bg-primary-500 border-primary-500 text-white"
                        : "dark:bg-dark-600 border-gray-300 bg-gray-100 text-gray-300",
                    isClickable && currentStep !== i && "cursor-pointer",
                    !isClickable && "cursor-not-allowed",
                  )}
                >
                  {isDone ? <HiCheck className="h-4 w-4" /> : i + 1}
                </button>

                <span
                  className={clsx(
                    "mt-3 text-center text-xs font-medium whitespace-nowrap",
                    currentStep === i ? "text-primary-500" : "text-gray-500",
                  )}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  function getLeftSiblingStep(
    stepKey: StepKey,
    keys: StepKey[],
  ): StepKey | undefined {
    const index = keys.indexOf(stepKey);
    return index < 1 ? undefined : keys[index - 1];
  }
}