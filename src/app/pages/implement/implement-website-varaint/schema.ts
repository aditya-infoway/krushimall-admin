// src/app/pages/implement/implement-website-varaint/components/schema.ts
// Import Dependencies
import * as Yup from "yup";

// ----------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------
const numOrNull = (v: unknown, o: unknown) => (o === "" ? null : v);
const numOrUndef = (v: unknown, o: unknown) => (o === "" ? undefined : v);

const yesNo = ["yes", "no"] as const;

// ----------------------------------------------------------------------
// STEP 1 - BASIC INFORMATION
// ----------------------------------------------------------------------
export const ImplementBasicInformationSchema = Yup.object().shape({
  // Master data (Category > Brand > Model > Variant)
  categoryId: Yup.string().required("Equipment Category is required"),
  implementType: Yup.string().trim().required("Equipment Type is required"),
  brandId: Yup.string().trim().required("Brand is required"),
  modelId: Yup.string().trim().required("Model is required"),
  variantId: Yup.string().nullable(),
categoryName: Yup.string().nullable(),
brandName: Yup.string().nullable(),
modelName: Yup.string().nullable(),
variantName: Yup.string().nullable(),
  // Equipment details
  displayName: Yup.string()
    .trim()
    .required("Display Name is required")
    .max(200, "Display Name cannot exceed 200 characters"),
  manufacturingYear: Yup.string().required("Manufacturing Year is required"),
  purchaseYear: Yup.string().nullable(),
  equipmentCondition: Yup.string().required("Equipment Condition is required"),
  serialNumber: Yup.string().nullable(),
  productCode: Yup.string().nullable(),
  color: Yup.string().nullable(),

  // Key Highlights
  highlights: Yup.object().shape({
    highlight1: Yup.string().trim(),
    highlight2: Yup.string().trim(),
    highlight3: Yup.string().trim(),
    highlight4: Yup.string().trim(),
    highlight5: Yup.string().trim(),
  }),

  // Location
  country: Yup.string().required("Country is required"),
  state: Yup.string().required("State is required"),
  district: Yup.string().required("District is required"),
  taluka: Yup.string().nullable(),
  village: Yup.string().nullable(),

  // Seller details
  sellerType: Yup.string()
    .oneOf(["farmer", "dealer", "individual"])
    .required("Seller Type is required"),
  ownerType: Yup.string()
    .oneOf(["first_owner", "second_owner", "third_owner"])
    .required("Ownership is required"),
  ownershipProofAvailable: Yup.boolean().nullable(),
  usage: Yup.string()
    .oneOf(["farming", "commercial", "rent"])
    .required("Usage is required"),
});

// ----------------------------------------------------------------------
// STEP 2 - SPECIFICATIONS
// ----------------------------------------------------------------------
export const ImplementSpecificationsSchema = Yup.object().shape({
  implementType: Yup.string().trim().required("Equipment Type is required"),
  powerSource: Yup.string()
    .oneOf([
      "tractor_pto",
      "electric",
      "diesel",
      "petrol",
      "manual",
      "hydraulic",
      "solar",
    ])
    .required("Power Source is required"),
  powerRequirement: Yup.string().nullable(),
  requiredTractorHp: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),

  workingWidth: Yup.string().nullable(),
  workingCapacity: Yup.string().nullable(),
  workingSpeed: Yup.string().nullable(),
  workingDepth: Yup.string().nullable(),
  weight: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),

  // Dimensions
  length: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),
  width: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),
  height: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),

  // General
  productionCapacity: Yup.string().nullable(),
  fuelConsumption: Yup.string().nullable(),
  rpm: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),
  numberOfBladesTinesRotors: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),
  numberOfRows: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),
  tankCapacity: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),

  // Dynamic block - Thresher
  threshingCapacity: Yup.string().nullable(),
  cropType: Yup.string().nullable(),
  drumSize: Yup.string().nullable(),
  fanType: Yup.string().nullable(),
  cleaningSystem: Yup.string().nullable(),

  // Dynamic block - Rotavator
  rotorRpm: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),

  // Dynamic block - Sprayer
  sprayWidth: Yup.string().nullable(),
  pumpType: Yup.string().nullable(),
  nozzleCount: Yup.number()
    .transform(numOrNull)
    .nullable()
    .typeError("Must be a number"),
  pressure: Yup.string().nullable(),
});

// ----------------------------------------------------------------------
// STEP 3 - CONDITION
// ----------------------------------------------------------------------
const conditionField = (label: string) =>
  Yup.string().required(`${label} is required`);

export const ImplementConditionSchema = Yup.object().shape({
  overallCondition: Yup.string()
    .oneOf(["excellent", "very_good", "good", "average", "needs_repair"])
    .required("Overall Condition is required"),

  mechanical: Yup.object().shape({
    mainMachineCondition: conditionField("Main Machine Condition"),
    driveSystem: conditionField("Drive System"),
    beltChainCondition: conditionField("Belt / Chain Condition"),
    bearingCondition: conditionField("Bearing Condition"),
    gearboxCondition: conditionField("Gearbox Condition"),
  }),
  oilLeakage: Yup.string().oneOf(yesNo).required("Oil Leakage status is required"),

  workingCondition: Yup.string()
    .oneOf(["fully_working", "partially_working", "not_working", "needs_repair"])
    .required("Working Condition is required"),

  electrical: Yup.object().shape({
    wiring: Yup.string().nullable(),
    motorStarter: Yup.string().nullable(),
    battery: Yup.string().nullable(),
    lights: Yup.string().nullable(),
    controlPanel: Yup.string().nullable(),
  }),
});

// ----------------------------------------------------------------------
// STEP 4 - PARTS & SERVICE
// ----------------------------------------------------------------------
export const ImplementPartsServiceSchema = Yup.object().shape({
  partsCondition: Yup.object().shape({
    blades: Yup.string().nullable(),
    belts: Yup.string().nullable(),
    bearings: Yup.string().nullable(),
    chains: Yup.string().nullable(),
    gears: Yup.string().nullable(),
    rollers: Yup.string().nullable(),
    nozzles: Yup.string().nullable(),
  }),

  attachments: Yup.object().shape({
    rotavator: Yup.boolean(),
    cultivator: Yup.boolean(),
    trailer: Yup.boolean(),
    trolley: Yup.boolean(),
    mbPlough: Yup.boolean(),
    seedDrill: Yup.boolean(),
    sprayer: Yup.boolean(),
    dozer: Yup.boolean(),
    loader: Yup.boolean(),
    other: Yup.boolean(),
  }),
  otherAttachmentName: Yup.string().when("attachments.other", {
    is: true,
    then: (schema) =>
      schema.trim().required("Please specify the other attachment"),
    otherwise: (schema) => schema.nullable(),
  }),

  lastServiceDate: Yup.string().nullable(),
  majorRepair: Yup.string().oneOf(["never", "minor", "major"]).nullable(),
  partsReplaced: Yup.object().shape({
    gearboxRepaired: Yup.string().oneOf(yesNo).nullable(),
    beltChainChanged: Yup.string().oneOf(yesNo).nullable(),
    bearingChanged: Yup.string().oneOf(yesNo).nullable(),
  }),

  accidentDamage: Yup.string()
    .oneOf(["never", "minor", "major"])
    .required("Please select Accident Damage status"),
  floodDamage: Yup.string()
    .oneOf(yesNo)
    .required("Please select Flood Damage status"),
});

// ----------------------------------------------------------------------
// STEP 5 - PRICE & LOCATION
// ----------------------------------------------------------------------
export const EquipmentPriceLocationSchema = Yup.object().shape({
  expectedPrice: Yup.number()
    .transform(numOrUndef)
    .typeError("Expected Price must be a number")
    .required("Expected Price Required")
    .moreThan(0, "Expected Price must be greater than 0"),

  negotiable: Yup.string().trim().oneOf(["yes", "no"]).nullable(),
  exchangeAvailable: Yup.string().trim().oneOf(["yes", "no"]).nullable(),
  financeAvailable: Yup.string().trim().oneOf(["yes", "no"]).required("Finance Availability Required"),

  country: Yup.string().trim().required("Country is required"),
  state: Yup.string().trim().required("State Required"),
  district: Yup.string().trim().required("District Required"),
  taluka: Yup.string().trim(),
  village: Yup.string().trim(),
  pincode: Yup.string()
    .trim()
    .matches(/^[1-9][0-9]{5}$/, "Enter a valid pincode")
    .required("Pincode Required"),
  landmark: Yup.string().trim(),
  latitude: Yup.number().transform(numOrNull).nullable(),
  longitude: Yup.number().transform(numOrNull).nullable(),
});

// ----------------------------------------------------------------------
// STEP 6 - MEDIA & DOCUMENTS
// ----------------------------------------------------------------------
export const ImplementMediaDocumentSchema = Yup.object().shape({
  // Images (required)
  frontView: Yup.mixed().required("Front View image is required"),
  leftView: Yup.mixed().required("Left View image is required"),
  rightView: Yup.mixed().required("Right View image is required"),
  rearView: Yup.mixed().required("Rear View image is required"),
  mainImplement: Yup.mixed().required("Main Implement image is required"),
  workingMechanism: Yup.mixed().required("Working Mechanism image is required"),
  controlPanel: Yup.mixed().required("Control Panel image is required"),
  serialNumberImage: Yup.mixed().required("Serial Number image is required"),

  // Images (optional)
  attachmentsImage: Yup.mixed().nullable(),
  tyresWheels: Yup.mixed().nullable(),
  additionalImage1: Yup.mixed().nullable(),
  additionalImage2: Yup.mixed().nullable(),
  additionalImage3: Yup.mixed().nullable(),
  additionalImage4: Yup.mixed().nullable(),
  additionalImage5: Yup.mixed().nullable(),

  // Videos (optional)
  walkaroundVideo: Yup.mixed().nullable(),
  walkaroundVideoLink: Yup.string().url("Invalid YouTube URL").nullable(),
  workingVideo: Yup.mixed().nullable(),
  workingVideoLink: Yup.string().url("Invalid YouTube URL").nullable(),
  machineStartVideo: Yup.mixed().nullable(),
  machineStartVideoLink: Yup.string().url("Invalid YouTube URL").nullable(),
  ptoWorkingVideo: Yup.mixed().nullable(),
  ptoWorkingVideoLink: Yup.string().url("Invalid YouTube URL").nullable(),
  hydraulicWorkingVideo: Yup.mixed().nullable(),
  hydraulicWorkingVideoLink: Yup.string().url("Invalid YouTube URL").nullable(),

  // Documents
  brochure: Yup.mixed().required("Brochure / Spec Sheet is required"),
  purchaseInvoice: Yup.mixed().nullable(),
  ownershipProof: Yup.mixed().nullable(),
  warrantyDocument: Yup.mixed().nullable(),
  insurance: Yup.mixed().nullable(),
  serviceRecords: Yup.mixed().nullable(),
  otherDocuments: Yup.mixed().nullable(),
});

// ----------------------------------------------------------------------
// STEP 7 - PREVIEW & SUBMIT
// ----------------------------------------------------------------------
export const ImplementPreviewSubmitSchema = Yup.object().shape({
  agreed: Yup.boolean()
    .oneOf([true], "You must agree to the terms and conditions to submit")
    .required("Agreement required"),
});

// ======================================================================
// TYPES
// ======================================================================
type YesNo = "yes" | "no";

export type ImplementBasicInformationType = {
  // Master data
  categoryId: string;
  implementType: string;
  brandId: string;
  modelId: string;
  variantId?: string | null;
// In ImplementBasicInformationType
categoryName?: string;
brandName?: string;
modelName?: string;
variantName?: string;
  // Equipment details
  displayName: string;
  manufacturingYear: string;
  purchaseYear?: string | null;
  equipmentCondition: string;
  serialNumber?: string | null;
  productCode?: string | null;
  color?: string | null;

  // Key Highlights
  highlights: {
    highlight1?: string;
    highlight2?: string;
    highlight3?: string;
    highlight4?: string;
    highlight5?: string;
  };

  // Location
  country: string;
  state: string;
  district: string;
  taluka?: string | null;
  village?: string | null;

  // Seller details
  sellerType: "farmer" | "dealer" | "individual";
  ownerType: "first_owner" | "second_owner" | "third_owner";
  ownershipProofAvailable?: boolean | null;
  usage: "farming" | "commercial" | "rent";
};
export type ImplementSpecificationsType = {
  // Ye 2 provider me nahi hain, isliye optional (Basic Information me already hain)
  implementType?: string;
  powerSource?: string;

  powerRequirement: string;
  requiredTractorHp: number | null;

  workingWidth: string;
  workingCapacity: string;
  workingSpeed: string;
  workingDepth: string;
  weight: number | null;

  length: number | null;
  width: number | null;
  height: number | null;

  productionCapacity: string;
  fuelConsumption: string;
  rpm: number | null;
  numberOfBladesTinesRotors: number | null;
  numberOfRows: number | null;
  tankCapacity: number | null;

  // Thresher
  threshingCapacity: string;
  cropType: string;
  drumSize: string;
  fanType: string;
  cleaningSystem: string;

  // Rotavator
  rotorRpm: number | null;

  // Sprayer
  sprayWidth: string;
  pumpType: string;
  nozzleCount: number | null;
  pressure: string;
};


export type ImplementConditionType = {
  overallCondition: "excellent" | "very_good" | "good" | "average" | "needs_repair";
  mechanical: {
    mainMachineCondition: string;
    driveSystem: string;
    beltChainCondition: string;
    bearingCondition: string;
    gearboxCondition: string;
  };
  oilLeakage: YesNo;
  workingCondition:
    | "fully_working"
    | "partially_working"
    | "not_working"
    | "needs_repair";
  electrical: {
    wiring?: string | null;
    motorStarter?: string | null;
    battery?: string | null;
    lights?: string | null;
    controlPanel?: string | null;
  };
};

export type ImplementPartsServiceType = {
  partsCondition: {
    blades?: string | null;
    belts?: string | null;
    bearings?: string | null;
    chains?: string | null;
    gears?: string | null;
    rollers?: string | null;
    nozzles?: string | null;
  };
  attachments: {
    rotavator?: boolean;
    cultivator?: boolean;
    trailer?: boolean;
    trolley?: boolean;
    mbPlough?: boolean;
    seedDrill?: boolean;
    sprayer?: boolean;
    dozer?: boolean;
    loader?: boolean;
    other?: boolean;
  };
  otherAttachmentName?: string | null;
  lastServiceDate?: string | null;
  majorRepair?: "never" | "minor" | "major" | null;
  partsReplaced: {
    gearboxRepaired?: YesNo | null;
    beltChainChanged?: YesNo | null;
    bearingChanged?: YesNo | null;
  };
  accidentDamage: "never" | "minor" | "major";
  floodDamage: YesNo;
};

export type EquipmentPriceLocationType = {
  expectedPrice: number | null;
  negotiable?: string | null;
  exchangeAvailable?: string | null;
  financeAvailable: string;

  country: string;
  state: string;
  district: string;
  taluka?: string;
  village?: string;
  pincode: string;
  landmark?: string;
  latitude?: number | null;
  longitude?: number | null;
};

export type ImplementMediaDocumentType = {
  // Images
  frontView: File | null;
  leftView: File | null;
  rightView: File | null;
  rearView: File | null;
  mainImplement: File | null;
  workingMechanism: File | null;
  controlPanel: File | null;
  serialNumberImage: File | null;
  attachmentsImage?: File | null;
  tyresWheels?: File | null;
  additionalImage1?: File | null;
  additionalImage2?: File | null;
  additionalImage3?: File | null;
  additionalImage4?: File | null;
  additionalImage5?: File | null;

  // Videos
  walkaroundVideo?: File | null;
  walkaroundVideoLink?: string;
  workingVideo?: File | null;
  workingVideoLink?: string;
  machineStartVideo?: File | null;
  machineStartVideoLink?: string;
  ptoWorkingVideo?: File | null;
  ptoWorkingVideoLink?: string;
  hydraulicWorkingVideo?: File | null;
  hydraulicWorkingVideoLink?: string;

  // Documents
  brochure: File | null;
  purchaseInvoice?: File | null;
  ownershipProof?: File | null;
  warrantyDocument?: File | null;
  insurance?: File | null;
  serviceRecords?: File | null;
  otherDocuments?: File | null;
};

export type ImplementPreviewSubmitType = {
  agreed: boolean;
};