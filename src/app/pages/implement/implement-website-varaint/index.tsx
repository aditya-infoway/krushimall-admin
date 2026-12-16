// Import Dependencies
import React, { useState, useEffect } from "react";
import clsx from "clsx";
import { useNavigate, useSearchParams } from "react-router";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

// Local Imports
import apiHelper from "@/utils/apiHelper";
import { Page } from "@/components/shared/Page";
import { Card } from "@/components/ui";
import { ImplementFormProvider } from "./ImplementFormProvider";
import { Stepper } from "./Stepper";
import { UnderReview } from "./UnderReview";
import { FormState } from "./ImplementFormContext";
import { BasicInformation } from "./steps/BasicInformation";
import { Specifications } from "./steps/Specifications";
import { Condition } from "./steps/Condition";
import { PartsService } from "./steps/PartsService";
import { PriceLocation } from "./steps/PriceLocation";
import { MediaDocument } from "./steps/MediaDocumnet";
import { PreviewSubmit } from "./steps/PreviewSubmit";

// ----------------------------------------------------------------------
// ⚠️ Apne backend / router ke hisaab se yahin badlo
// ----------------------------------------------------------------------
const API_GET_BY_ID = "equipmentVariant"; // GET `${API_GET_BY_ID}/:id`
const LIST_PATH = "/master/variant/implement-website"; // list page ka route

export interface Step {
  key: keyof FormState["formData"];
  component: React.ComponentType<any>;
  label: string;
  description: string;
}

const steps: Step[] = [
  {
    key: "BasicInformation",
    component: BasicInformation,
    label: "Basic Information",
    description: "Select category, brand, model, variant and add basic details of this implement",
  },
  {
    key: "Specifications",
    component: Specifications,
    label: "Specifications",
    description: "Add working capacity, dimensions and technical specifications of this implement",
  },
  {
    key: "Condition",
    component: Condition,
    label: "Condition",
    description: "Add overall, mechanical and working condition of this implement",
  },
  {
    key: "PartsService",
    component: PartsService,
    label: "Parts & Service",
    description: "Add parts condition, attachments and service history of this implement",
  },
  {
    key: "PriceLocation",
    component: PriceLocation,
    label: "Price & Location",
    description: "Add pricing, finance options and location details of this implement",
  },
  {
    key: "MediaDocument",
    component: MediaDocument,
    label: "Media & Document",
    description: "Upload images, videos and documents of this implement",
  },
  {
    key: "PreviewSubmit",
    component: PreviewSubmit,
    label: "Preview & Submit",
    description: "Review all the details and agree to the terms before submitting",
  },
];

const ImplementWebsiteVariantForm = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Dynamic ID from URL
  const urlId = searchParams.get("id");

  // Create aur Edit dono me use hota hai
  const [implementVariantId, setImplementVariantId] = useState<string | null>(
    urlId,
  );

  const isEditMode = Boolean(urlId);

  // URL ke saath state sync rakho
  useEffect(() => {
    setImplementVariantId(urlId);
  }, [urlId]);

  // Edit mode: poora record ek baar fetch karo
  useEffect(() => {
    if (!urlId) {
      setEditData(null);
      return;
    }

    const fetchImplementVariant = async () => {
      try {
        setLoading(true);

        const response = await apiHelper.get(`${API_GET_BY_ID}/${urlId}`);
        const variant = response?.data?.data ?? response?.data;

        setEditData(variant);
        setImplementVariantId(String(variant?.id ?? urlId));

        // Last saved step se resume karo
        if (typeof variant?.currentStep === "number") {
          setCurrentStep(variant.currentStep);
        }
      } catch (error) {
        console.error("Failed to fetch Implement Website Variant:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchImplementVariant();
  }, [urlId]);

  const ActiveForm = steps[currentStep].component;

  if (loading) {
    return (
      <Page title="Implement Website Variant">
        <div className="flex min-h-100 items-center justify-center">
          <p className="text-gray-500">Loading implement website variant...</p>
        </div>
      </Page>
    );
  }

  const stepsNode = (
    <div className="col-span-12">
      <Card className="mb-5 p-5">
        <Stepper
          steps={steps}
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
          // Edit mode me saare steps checked + direct clickable
          isEditMode={isEditMode}
        />
      </Card>

      <Card className="p-5">
        <h5 className="dark:text-dark-100 text-lg font-medium text-gray-800">
          {steps[currentStep].label}
        </h5>

        <p className="dark:text-dark-200 mb-6 text-sm text-gray-500">
          {steps[currentStep].description}
        </p>

        {!finished && (
          <ActiveForm
            setCurrentStep={setCurrentStep}
            setFinished={setFinished}
            // Saare steps me same dynamic ID
            implementVariantId={implementVariantId}
            // Naya record create hone ke baad ID set karne ke liye
            setImplementVariantId={setImplementVariantId}
            // DB ka poora existing data
            editData={editData}
            // Save ke baad parent data update karne ke liye
            setEditData={setEditData}
            isEditMode={isEditMode}
          />
        )}
      </Card>
    </div>
  );

  return (
    <Page title="Implement Website Variant">
      <div className="transition-content grid w-full grid-rows-[auto_1fr] px-(--margin-x) pb-8">
        <div className="flex items-center justify-between py-5 lg:py-6">
          <h2 className="dark:text-dark-50 text-xl font-medium tracking-wide text-gray-800 lg:text-2xl">
            {isEditMode
              ? "Edit Implement Website Variant"
              : "Add Implement Website Variant"}
          </h2>

          <button
            type="button"
            onClick={() => navigate(LIST_PATH)}
            className="dark:hover:bg-dark-600 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to List
          </button>
        </div>

        <ImplementFormProvider>
          <div
            className={clsx(
              "grid grid-cols-12 gap-4 sm:gap-5 lg:gap-6",
              !finished && "grid-rows-[auto_1fr] sm:grid-rows-none",
            )}
          >
            {finished ? (
              <div className="col-span-12 place-self-center">
                <UnderReview listPath={LIST_PATH} />
              </div>
            ) : (
              stepsNode
            )}
          </div>
        </ImplementFormProvider>
      </div>
    </Page>
  );
};

export default ImplementWebsiteVariantForm;