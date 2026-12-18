import { createSafeContext } from "@/utils/createSafeContext";
import {
  ImplementBasicInformationType,
  ImplementSpecificationsType,
  ImplementConditionType,
  ImplementPartsServiceType,
  EquipmentPriceLocationType,
  ImplementMediaDocumentType,
  ImplementPreviewSubmitType,
} from "./schema";
import { Dispatch } from "react";

export interface StepStatus {
  isDone: boolean;
}

export type StepKey =
  | "BasicInformation"
  | "Specifications"
  | "Condition"
  | "PartsService"
  | "PriceLocation"
  | "MediaDocument"
  | "PreviewSubmit";

export interface FormState {
  readonly formData: {
    BasicInformation: ImplementBasicInformationType;
    Specifications: ImplementSpecificationsType;
    Condition: ImplementConditionType;
    PartsService: ImplementPartsServiceType;
    PriceLocation: EquipmentPriceLocationType;
    MediaDocument: ImplementMediaDocumentType;
    PreviewSubmit: ImplementPreviewSubmitType;
  };
  readonly stepStatus: {
    [key in StepKey]: StepStatus;
  };
}

export type FormAction =
  | { type: "SET_FORM_DATA"; payload: Partial<FormState["formData"]> }
  | { type: "SET_STEP_STATUS"; payload: Partial<FormState["stepStatus"]> };

export interface ImplementFormContextType {
  state: FormState;
  dispatch: Dispatch<FormAction>;
}

export const [ImplementFormContextProvider, useImplementFormContext] =
  createSafeContext<ImplementFormContextType>(
    "useImplementFormContext must be used within an ImplementFormContextProvider",
  );