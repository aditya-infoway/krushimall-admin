// src/app/pages/implement/implement-website-variant/components/steps/MediaDocument.tsx
// Import Dependencies
import { yupResolver } from "@hookform/resolvers/yup";
import { Resolver, useForm } from "react-hook-form";
import { useState, useEffect } from "react";

// Local Imports
import { Button } from "@/components/ui";
import { useImplementFormContext } from "../ImplementFormContext";
import {
  ImplementMediaDocumentSchema,
  ImplementMediaDocumentType,
} from "../schema";
import { Upload, Trash2, FileText, Video } from "lucide-react";
import { toast } from "sonner";
import apiHelper from "@/utils/apiHelper";

// ----------------------------------------------------------------------
// ⚠️ Apne backend ke hisaab se yahin badlo
// ----------------------------------------------------------------------
const API = {
  base: "/equipmentVariant",
};

// Images — schema ke mandatory + optional (10 exact, screenshot jaisa)
const imageUploads = [
  { key: "frontView", label: "Front View", required: true },
  { key: "leftView", label: "Left View", required: true },
  { key: "rightView", label: "Right View", required: true },
  { key: "rearView", label: "Rear View", required: true },
  { key: "mainImplement", label: "Main Equipment", required: true },
  { key: "workingMechanism", label: "Working Mechanism", required: true },
  { key: "controlPanel", label: "Control Panel", required: true },
  { key: "serialNumberImage", label: "Serial Number", required: true },
  { key: "attachmentsImage", label: "Attachments", required: false },
  {
    key: "tyresWheels",
    label: "Tyres / Wheels (if applicable)",
    required: false,
  },
];

// Videos — schema ke hisaab se 5
const videoUploads = [
  { key: "walkaroundVideo", label: "Walkaround Video" },
  { key: "workingVideo", label: "Working Video" },
  { key: "machineStartVideo", label: "Machine Start Video" },
  { key: "ptoWorkingVideo", label: "PTO Working Video" },
  { key: "hydraulicWorkingVideo", label: "Hydraulic Working Video" },
];

// Documents — schema ke hisaab se 7
const documentUploads = [
  { key: "brochure", label: "Brochure / Spec Sheet", required: true },
  { key: "purchaseInvoice", label: "Purchase Invoice", required: false },
  { key: "ownershipProof", label: "Ownership Proof", required: false },
  { key: "warrantyDocument", label: "Warranty Document", required: false },
  { key: "insurance", label: "Insurance", required: false },
  { key: "serviceRecords", label: "Service Records", required: false },
  { key: "otherDocuments", label: "Other Documents", required: false },
];

interface MediaDocumentProps {
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  implementVariantId: string | null;
  editData: any;
  isEditMode?: boolean;
}

export function MediaDocument({
  setCurrentStep,
  implementVariantId,
  editData,
  isEditMode,
}: MediaDocumentProps) {
  const implementFormCtx = useImplementFormContext();
  const [loading, setLoading] = useState(false);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [videoPreviews, setVideoPreviews] = useState<Record<string, string>>(
    {},
  );
  const [documents, setUploadedDocs] = useState<Record<string, any>>({});

  const {
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ImplementMediaDocumentType>({
    resolver: yupResolver(
      ImplementMediaDocumentSchema,
    ) as unknown as Resolver<ImplementMediaDocumentType>,
    defaultValues: implementFormCtx.state.formData.MediaDocument,
  });

  // ─── Edit mode: DB data se form fill ──────────────────────────────────
  useEffect(() => {
    if (!editData) return;

    const imageKeys = imageUploads.map((i) => i.key);
    const videoKeys = videoUploads.map((v) => v.key);
    const docKeys = documentUploads.map((d) => d.key);

    const newPreviews: Record<string, string> = {};
    imageKeys.forEach((key) => {
      if (editData[key]) {
        newPreviews[key] = apiHelper.getImageUrl(editData[key]);
        setValue(key as any, editData[key]);
      }
    });
    setPreviews((prev) => ({ ...prev, ...newPreviews }));

    const newVideoPreviews: Record<string, string> = {};
    videoKeys.forEach((key) => {
      if (editData[key]) {
        newVideoPreviews[key] = apiHelper.getImageUrl(editData[key]);
        setValue(key as any, editData[key]);
      }
    });
    setVideoPreviews((prev) => ({ ...prev, ...newVideoPreviews }));

    const newDocs: Record<string, any> = {};
    docKeys.forEach((key) => {
      if (editData[key]) {
        newDocs[key] = { name: editData[key].split("/").pop() };
        setValue(key as any, editData[key]);
      }
    });
    setUploadedDocs((prev) => ({ ...prev, ...newDocs }));
  }, [editData, setValue]);

  // ─── File change ──────────────────────────────────────────────────────
  const handleFileChange = (key: string, file: File | null) => {
    if (!file) return;

    setValue(key as any, file);

    if (file.type.startsWith("video/")) {
      setVideoPreviews((prev) => ({
        ...prev,
        [key]: URL.createObjectURL(file),
      }));
    } else if (file.type.startsWith("image/")) {
      setPreviews((prev) => ({
        ...prev,
        [key]: URL.createObjectURL(file),
      }));
    }

    setUploadedDocs((prev) => ({ ...prev, [key]: file }));
  };

  const removeImage = (key: string) => {
    setValue(key as any, null);
    setPreviews((prev) => ({ ...prev, [key]: "" }));
  };

  const removeVideo = (key: string) => {
    setValue(key as any, null);
    setVideoPreviews((prev) => ({ ...prev, [key]: "" }));
  };

  const removeDocument = (key: string) => {
    setUploadedDocs((prev) => ({ ...prev, [key]: null }));
    setValue(key as any, null);
  };

  // ─── Submit ───────────────────────────────────────────────────────────
  const onSubmit = async (data: ImplementMediaDocumentType) => {
    try {
      setLoading(true);

      if (!implementVariantId) {
        toast.warning(
          "No website variant found. Please save basic information first.",
        );
        return;
      }

      const formData = new FormData();

      Object.entries(data).forEach(([key, value]) => {
        if (value instanceof File) {
          formData.append(key, value);
        }
      });

      await apiHelper.put(
        `${API.base}/${implementVariantId}/save-step`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      implementFormCtx.dispatch({
        type: "SET_FORM_DATA",
        payload: { MediaDocument: data },
      });

      implementFormCtx.dispatch({
        type: "SET_STEP_STATUS",
        payload: { MediaDocument: { isDone: true } },
      });

      toast.success("Media and documents saved successfully!");
      setCurrentStep(6);
    } catch (error: any) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Failed to save media and documents. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = () => {
    const formData = watch();
    implementFormCtx.dispatch({
      type: "SET_FORM_DATA",
      payload: { MediaDocument: { ...formData } },
    });
    toast.success("Draft saved successfully!");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
      <div className="mt-6 space-y-8">
        {/* Images Upload Section */}
        <div>
          {/* <h3 className="mb-2 text-lg font-semibold">Images Upload</h3>
          <p className="mb-4 text-sm text-gray-500">
            Upload images of your implement from different angles
          </p> */}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {imageUploads.map((image) => (
              <div key={image.key}>
                <label className="mb-2 block text-sm font-medium">
                  {image.label}
                  {image.required && <span className="text-red-500">*</span>}
                </label>

                <div className="relative h-50 overflow-hidden rounded-lg border border-dashed border-gray-600">
                  {previews[image.key] ? (
                    <>
                      <label className="block h-50 cursor-pointer">
                        <img
                          src={previews[image.key]}
                          alt={image.label}
                          className="h-50 w-full object-cover"
                        />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileChange(
                              image.key,
                              e.target.files?.[0] || null,
                            )
                          }
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => removeImage(image.key)}
                        className="bg-primary-500 absolute top-2 right-2 rounded p-1 text-white"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  ) : (
                    <label className="flex h-50 cursor-pointer flex-col items-center justify-center">
                      <Upload className="text-primary-500 h-8 w-8" />
                      <span className="text-primary-500 text-sm">
                        Upload Image
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileChange(
                            image.key,
                            e.target.files?.[0] || null,
                          )
                        }
                      />
                    </label>
                  )}
                </div>

                {errors[image.key as keyof ImplementMediaDocumentType] && (
                  <p className="mt-1 text-xs text-red-500">
                    {
                      errors[image.key as keyof ImplementMediaDocumentType]
                        ?.message as string
                    }
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8 border-b border-gray-600" />

        {/* Videos Upload Section */}
        <div>
          <h3 className="mb-2 text-lg font-semibold">Videos Upload</h3>
          <p className="mb-4 text-sm text-gray-500">
            Upload videos showcasing your implement (Optional)
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {videoUploads.map((video) => (
              <div key={video.key}>
                <label className="mb-2 block text-sm font-medium">
                  {video.label}
                </label>

                <div className="relative h-50 overflow-hidden rounded-lg border border-dashed border-gray-600">
                  {videoPreviews[video.key] ? (
                    <>
                      <video
                        src={videoPreviews[video.key]}
                        className="h-50 w-full object-cover"
                        controls
                      />
                      <button
                        type="button"
                        onClick={() => removeVideo(video.key)}
                        className="bg-primary-500 absolute top-2 right-2 rounded p-1 text-white"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  ) : (
                    <label className="flex h-50 cursor-pointer flex-col items-center justify-center">
                      <Video className="text-primary-500 h-8 w-8" />
                      <span className="text-primary-500 text-sm">
                        Upload Video
                      </span>
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileChange(
                            video.key,
                            e.target.files?.[0] || null,
                          )
                        }
                      />
                    </label>
                  )}
                </div>

                {errors[video.key as keyof ImplementMediaDocumentType] && (
                  <p className="mt-1 text-xs text-red-500">
                    {
                      errors[video.key as keyof ImplementMediaDocumentType]
                        ?.message as string
                    }
                  </p>
                )}
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-gray-500">
            Supported format: MP4, WebM, AVI (Max size: 50MB)
          </p>
        </div>

        <div className="mb-8 border-b border-gray-600" />

        {/* Documents Uploads Section */}
        <div>
          <h3 className="mb-2 text-lg font-semibold">Documents Uploads</h3>
          <p className="mb-4 text-sm text-gray-500">
            Upload implement related documents
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {documentUploads.map((doc) => (
              <div key={doc.key}>
                <label className="mb-2 block text-sm font-medium">
                  {doc.label}
                  {doc.required && <span className="text-red-500">*</span>}
                </label>

                <div className="relative rounded-lg border border-dashed border-gray-600">
                  <label className="flex h-32 cursor-pointer flex-col items-center justify-center">
                    {documents?.[doc.key] ? (
                      <>
                        <FileText className="text-primary-500 mb-2 h-8 w-8" />
                        <p className="text-primary-500 max-w-full truncate text-xs font-medium">
                          {documents[doc.key]?.name}
                        </p>
                        <p className="mt-1 text-[10px] text-gray-500">
                          Click to replace PDF
                        </p>
                      </>
                    ) : (
                      <>
                        <FileText className="text-primary-500 mb-2 h-8 w-8" />
                        <span className="text-primary-500 text-sm font-medium">
                          Upload PDF
                        </span>
                        <span className="mt-1 text-xs text-gray-500">
                          Max size: 5MB
                        </span>
                      </>
                    )}

                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) =>
                        handleFileChange(doc.key, e.target.files?.[0] || null)
                      }
                    />
                  </label>
                </div>

                {errors[doc.key as keyof ImplementMediaDocumentType] && (
                  <p className="mt-1 text-sm text-red-500">
                    {
                      errors[doc.key as keyof ImplementMediaDocumentType]
                        ?.message as string
                    }
                  </p>
                )}
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-gray-500">
            Supported format: PDF (Max size: 5MB)
          </p>
        </div>

        {/* Required Fields Note */}
        <div className="text-sm text-gray-500">
          * Marked fields are mandatory
        </div>
      </div>

      <div className="mt-8 flex justify-between">
        <Button
          type="button"
          variant="outlined"
          className="min-w-28"
          onClick={() => setCurrentStep(4)}
        >
          Previous
        </Button>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outlined"
            className="min-w-28"
            onClick={handleSaveDraft}
          >
            Save as Draft
          </Button>
          <Button
            type="submit"
            className="min-w-28"
            color="primary"
            disabled={loading}
          >
            {isEditMode ? "Update & Next" : "Save & Next"}
          </Button>
        </div>
      </div>
    </form>
  );
}

export default MediaDocument;