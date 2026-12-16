// Import Dependencies
import { useReducer } from "react";

// Local Imports
import {
  FormAction,
  FormState,
  ImplementFormContextProvider,
} from "./ImplementFormContext";
import { ImplementConditionType, ImplementPartsServiceType } from "./schema";

// ----------------------------------------------------------------------

// Empty initial values for union-typed fields (user abhi select nahi kiya)
const emptyOverall = "" as ImplementConditionType["overallCondition"];
const emptyWorking = "" as ImplementConditionType["workingCondition"];
const emptyYesNo = "" as ImplementConditionType["oilLeakage"];
const emptyAccident = "" as ImplementPartsServiceType["accidentDamage"];
const emptyFlood = "" as ImplementPartsServiceType["floodDamage"];

const initialState: FormState = {
  formData: {
    // ─── Step 1: Basic Information ─────────────────────────────────────
    BasicInformation: {
      categoryId: "",
      implementType: "",
      brandId: "",
      modelId: "",
      modelYearId: "",
      variantId: "",
      isUpcoming: false,
      variantCode: "",
      categoryName: "",
      brandName: "",
      modelName: "",
      variantName: "",

      displayName: "",
      productCode: "",
      skuCode: "",
      launchYear: "",
      modelYear: "",
      country: "",
      implementStatus: "",
      powerSource: "",

      // Short Description
      shortDescription: "",

      // Key Highlights
      highlights: {
        highlight1: "",
        highlight2: "",
        highlight3: "",
        highlight4: "",
        highlight5: "",
      },

      // Available Colors
      colors: {
        red: false,
        blue: false,
        green: false,
        orange: false,
        black: false,
        white: false,
        custom: false,
      },
      customColorName: "",
      customColorCode: "#ff0000",
      showCustomColor: false,

      // Dealer Availability
      availableStates: [],
      availableDistricts: [],
      dealerName: "",
      dealerMobile: "",
      dealerEmail: "",
      dealerGstNo: "",
      dealerAddress: "",
      stockStatus: "",

      // SEO Details
      seoTitle: "",
      seoUrl: "",
      metaDescription: "",
      keywords: "",
    },

    // ─── Step 2: Specifications ────────────────────────────────────────
    Specifications: {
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

      // Thresher
      threshingCapacity: "",
      cropType: "",
      drumSize: "",
      fanType: "",
      cleaningSystem: "",

      // Rotavator
      rotorRpm: null,

      // Sprayer
      sprayWidth: "",
      pumpType: "",
      nozzleCount: null,
      pressure: "",
    },

    // ─── Step 3: Condition ─────────────────────────────────────────────
    Condition: {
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
    },

    // ─── Step 4: Parts & Service ───────────────────────────────────────
    PartsService: {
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
    },

    // ─── Step 5: Price & Location ──────────────────────────────────────
    PriceLocation: {
      // Pricing Details
      exShowroomPrice: null,
      onRoadPrice: null,
      currency: "INR",
      gst: 18,
      tcsApplicable: "no",
      tcsPercentage: null,
      exchangeOffer: "no",
      financeAvailable: "yes",
      emiAvailable: "yes",
      downPayment: null,
      offerPrice: null,
      negotiable: "no",

      // Location Details
      country: "",
      state: "",
      district: "",
      taluka: "",
      city: "",
      pincode: "",
      landmark: "",
      fullAddress: "",
      searchLocation: "",
      latitude: null,
      longitude: null,
    },

    // ─── Step 6: Media & Documents ─────────────────────────────────────
    MediaDocument: {
      // Images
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

      // Videos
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

      // Documents
      brochure: null,
      purchaseInvoice: null,
      ownershipProof: null,
      warrantyDocument: null,
      insurance: null,
      serviceRecords: null,
      otherDocuments: null,
    },

    // ─── Step 7: Preview & Submit ──────────────────────────────────────
    PreviewSubmit: {
      agreed: false,
    },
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