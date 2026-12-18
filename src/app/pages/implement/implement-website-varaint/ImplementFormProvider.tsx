// ImplementFormProvider.tsx
import { useReducer } from "react";

import {
  ImplementBasicInformationType,
  ImplementSpecificationsType,
  ImplementConditionType,
  ImplementPartsServiceType,
  EquipmentPriceLocationType,
  ImplementMediaDocumentType,
  ImplementPreviewSubmitType,
} from "./schema";
import {
  FormState,
  ImplementFormContextProvider,
  FormAction,
} from "./ImplementFormContext";

// Empty values for union-typed fields
const emptyOverall = "" as ImplementConditionType["overallCondition"];
const emptyWorking = "" as ImplementConditionType["workingCondition"];
const emptyYesNo = "" as ImplementConditionType["oilLeakage"];
const emptyAccident = "" as ImplementPartsServiceType["accidentDamage"];
const emptyFlood = "" as ImplementPartsServiceType["floodDamage"];

const initialBasicInformation: ImplementBasicInformationType = {
  categoryId: "",
  implementType: "",
  brandId: "",
  modelId: "",
  variantId: "",
  categoryName: "",
  brandName: "",
  modelName: "",
  variantName: "",

  displayName: "",
  manufacturingYear: "",
  purchaseYear: "",
  equipmentCondition: "",
  serialNumber: "",
  productCode: "",
  color: "",

  highlights: {
    highlight1: "",
    highlight2: "",
    highlight3: "",
    highlight4: "",
    highlight5: "",
  },

  country: "",
  state: "",
  district: "",
  taluka: "",
  village: "",

  sellerType: "" as ImplementBasicInformationType["sellerType"],
  ownerType: "" as ImplementBasicInformationType["ownerType"],
  ownershipProofAvailable: false,
  usage: "" as ImplementBasicInformationType["usage"],
};

const initialSpecifications: ImplementSpecificationsType = {
  powerRequirement: "",
  requiredTractorHp: null,
  workingWidth: "",
  workingCapacity: "",
  workingSpeed: "",
  workingDepth: "",
  weight: null,
  length: null,
  width: null,
  height: null,
  productionCapacity: "",
  fuelConsumption: "",
  rpm: null,
  numberOfBladesTinesRotors: null,
  numberOfRows: null,
  tankCapacity: null,
  threshingCapacity: "",
  cropType: "",
  drumSize: "",
  fanType: "",
  cleaningSystem: "",
  rotorRpm: null,
  sprayWidth: "",
  pumpType: "",
  nozzleCount: null,
  pressure: "",
};

const initialCondition: ImplementConditionType = {
  overallCondition: emptyOverall,
  mechanical: {
    mainMachineCondition: "",
    driveSystem: "",
    beltChainCondition: "",
    bearingCondition: "",
    gearboxCondition: "",
  },
  oilLeakage: emptyYesNo,
  workingCondition: emptyWorking,
  electrical: {
    wiring: "",
    motorStarter: "",
    battery: "",
    lights: "",
    controlPanel: "",
  },
};

const initialPartsService: ImplementPartsServiceType = {
  partsCondition: {
    blades: "",
    belts: "",
    bearings: "",
    chains: "",
    gears: "",
    rollers: "",
    nozzles: "",
  },
  attachments: {
    rotavator: false,
    cultivator: false,
    trailer: false,
    trolley: false,
    mbPlough: false,
    seedDrill: false,
    sprayer: false,
    dozer: false,
    loader: false,
    other: false,
  },
  otherAttachmentName: "",
  lastServiceDate: "",
  majorRepair: null,
  partsReplaced: {
    gearboxRepaired: null,
    beltChainChanged: null,
    bearingChanged: null,
  },
  accidentDamage: emptyAccident,
  floodDamage: emptyFlood,
};

const initialPriceLocation: EquipmentPriceLocationType = {
  expectedPrice: null,
  negotiable: "no",
  exchangeAvailable: "no",
  financeAvailable: "yes",

  country: "",
  state: "",
  district: "",
  taluka: "",
  village: "",
  pincode: "",
  landmark: "",
  latitude: null,
  longitude: null,
};

const initialMediaDocument: ImplementMediaDocumentType = {
  frontView: null,
  leftView: null,
  rightView: null,
  rearView: null,
  mainImplement: null,
  workingMechanism: null,
  controlPanel: null,
  serialNumberImage: null,
  attachmentsImage: null,
  tyresWheels: null,
  additionalImage1: null,
  additionalImage2: null,
  additionalImage3: null,
  additionalImage4: null,
  additionalImage5: null,

  walkaroundVideo: null,
  walkaroundVideoLink: "",
  workingVideo: null,
  workingVideoLink: "",
  machineStartVideo: null,
  machineStartVideoLink: "",
  ptoWorkingVideo: null,
  ptoWorkingVideoLink: "",
  hydraulicWorkingVideo: null,
  hydraulicWorkingVideoLink: "",

  brochure: null,
  purchaseInvoice: null,
  ownershipProof: null,
  warrantyDocument: null,
  insurance: null,
  serviceRecords: null,
  otherDocuments: null,
};

const initialPreviewSubmit: ImplementPreviewSubmitType = {
  agreed: false,
};

const initialState: FormState = {
  formData: {
    BasicInformation: initialBasicInformation,
    Specifications: initialSpecifications,
    Condition: initialCondition,
    PartsService: initialPartsService,
    PriceLocation: initialPriceLocation,
    MediaDocument: initialMediaDocument,
    PreviewSubmit: initialPreviewSubmit,
  },
  stepStatus: {
    BasicInformation: { isDone: false },
    Specifications: { isDone: false },
    Condition: { isDone: false },
    PartsService: { isDone: false },
    PriceLocation: { isDone: false },
    MediaDocument: { isDone: false },
    PreviewSubmit: { isDone: false },
  },
};

const reducer = (state: FormState, action: FormAction): FormState => {
  switch (action.type) {
    case "SET_FORM_DATA":
      return {
        ...state,
        formData: {
          ...state.formData,
          ...action.payload,
        },
      };
    case "SET_STEP_STATUS":
      return {
        ...state,
        stepStatus: {
          ...state.stepStatus,
          ...action.payload,
        },
      };
    default:
      return state;
  }
};

export function ImplementFormProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = { state, dispatch };
  return (
    <ImplementFormContextProvider value={value}>
      {children}
    </ImplementFormContextProvider>
  );
}