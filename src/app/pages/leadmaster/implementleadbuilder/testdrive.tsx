import { Fragment, useState, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Combobox } from "@/components/shared/form/Combobox";
import { DatePicker } from "@/components/shared/form/Datepicker";
import { Timepicker } from "@/components/shared/form/Timepicker";
import apiHelper from "@/utils/apiHelper";
import { toast } from "sonner";
import { useForm, Controller } from "react-hook-form";

interface ImplementTestDriveFormData {
  implementCategoryId: number | null;
  implementBrandId: number | null;
  implementModelId: number | null;
  implementVariantId: number | null;
  implementColourId: number | null;
  testDriveDate: string;
  testDriveFromTime: string;
  testDriveToTime: string;
  duration: string;
  vehicleSpeedometerRunning: string;
  licenceNo: string;
  feedback: string;
  remarks: string;
  placeOfTestDrive: "Dealership" | "Other Place";
}

interface ImplementTestDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Implement lead (id + uske implement selections se form prefill hota hai)
  lead?: any;
  onSuccess?: () => void;
}

// Feedback options
const feedbackOptions = [
  { id: "Excellent", name: "Excellent" },
  { id: "Good", name: "Good" },
  { id: "Average", name: "Average" },
  { id: "Poor", name: "Poor" },
];

const placeOptions = [
  { id: "Dealership", name: "Dealership" },
  { id: "Other Place", name: "Other Place" },
];

const unwrapList = (res: any): any[] => {
  const data = res?.data?.data || res?.data || res;
  return Array.isArray(data) ? data : [];
};

const emptyValues: ImplementTestDriveFormData = {
  implementCategoryId: null,
  implementBrandId: null,
  implementModelId: null,
  implementVariantId: null,
  implementColourId: null,
  testDriveDate: "",
  testDriveFromTime: "",
  testDriveToTime: "",
  duration: "",
  vehicleSpeedometerRunning: "",
  licenceNo: "",
  feedback: "",
  remarks: "",
  placeOfTestDrive: "Dealership",
};

export function ImplementTestDriveModal({
  isOpen,
  onClose,
  lead,
  onSuccess,
}: ImplementTestDriveModalProps) {
  const leadId: number | undefined = lead?.id;

  // Implement masters (sirf ACTIVE)
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [implementModels, setImplementModels] = useState<any[]>([]);
  const [implementVariants, setImplementVariants] = useState<any[]>([]);
  const [implementColours, setImplementColours] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<ImplementTestDriveFormData>({
    defaultValues: emptyValues,
  });

  // Cascading ke liye watch
  const formCategoryId = watch("implementCategoryId");
  const formBrandId = watch("implementBrandId");
  const formModelId = watch("implementModelId");
  const formVariantId = watch("implementVariantId");

  // ─── Cascading options (Category > Brand > Model > Variant > Colour) ────
  const categoryOptions = categories.map((c: any) => ({
    id: c.id,
    name: c.categoryName,
  }));

  const brandOptions = brands
    .filter((b: any) => Number(b.categoryId) === Number(formCategoryId))
    .map((b: any) => ({ id: b.id, name: b.brandName }));

  const modelOptions = implementModels
    .filter((m: any) => Number(m.brandId) === Number(formBrandId))
    .map((m: any) => ({ id: m.id, name: m.modelName }));

  const variantOptions = implementVariants
    .filter((v: any) => Number(v.modelId) === Number(formModelId))
    .map((v: any) => ({ id: v.id, name: v.variantName }));

  const colourOptions = implementColours
    .filter((c: any) => Number(c.variantId) === Number(formVariantId))
    .map((c: any) => ({ id: c.id, name: c.colourName }));

  // Form validation rules
  const validationRules = {
    implementCategoryId: { required: "Category is required" },
    implementBrandId: { required: "Brand is required" },
    implementModelId: { required: "Model is required" },
    implementVariantId: { required: "Variant is required" },
    implementColourId: { required: "Colour is required" },
    testDriveDate: { required: "Test Drive Date is required" },
    testDriveFromTime: { required: "From Time is required" },
    testDriveToTime: { required: "To Time is required" },
    duration: { required: "Duration is required" },
    licenceNo: { required: "Licence No is required" },
    feedback: { required: "Feedback is required" },
    vehicleSpeedometerRunning: {
      required: "Vehicle Speedometer Reading is required",
    },
  };

  const fetchImplementMasters = async () => {
    try {
      const [catRes, brandRes, modelRes, variantRes, colourRes] =
        await Promise.all([
          apiHelper.get("/implement-category"),
          apiHelper.get("/implement-brand"),
          apiHelper.get("/implement-model"),
          apiHelper.get("/implement-variant"),
          apiHelper.get("/implement-colour"),
        ]);

      const active = (res: any) =>
        unwrapList(res).filter((item: any) => item.status === "ACTIVE");

      setCategories(active(catRes));
      setBrands(active(brandRes));
      setImplementModels(active(modelRes));
      setImplementVariants(active(variantRes));
      setImplementColours(active(colourRes));
    } catch (error) {
      console.error("Error fetching implement masters:", error);
    }
  };

  // Modal khulte hi masters laao aur form reset karo.
  // Lead me jo implement select tha wahi prefill ho jata hai (badal sakte ho).
  useEffect(() => {
    if (isOpen) {
      fetchImplementMasters();
      reset({
        ...emptyValues,
        implementCategoryId: lead?.implementCategoryId ?? null,
        implementBrandId: lead?.implementBrandId ?? null,
        implementModelId: lead?.implementModelId ?? null,
        implementVariantId: lead?.implementVariantId ?? null,
        implementColourId: lead?.implementColourId ?? null,
      });
    }
  }, [isOpen, lead, reset]);

  // Upar wala badle to neeche wale reset
  const handleCategoryChange = (opt: any) => {
    setValue("implementCategoryId", opt?.id || null, { shouldValidate: true });
    setValue("implementBrandId", null);
    setValue("implementModelId", null);
    setValue("implementVariantId", null);
    setValue("implementColourId", null);
  };

  const handleBrandChange = (opt: any) => {
    setValue("implementBrandId", opt?.id || null, { shouldValidate: true });
    setValue("implementModelId", null);
    setValue("implementVariantId", null);
    setValue("implementColourId", null);
  };

  const handleModelChange = (opt: any) => {
    setValue("implementModelId", opt?.id || null, { shouldValidate: true });
    setValue("implementVariantId", null);
    setValue("implementColourId", null);
  };

  const handleVariantChange = (opt: any) => {
    setValue("implementVariantId", opt?.id || null, { shouldValidate: true });
    setValue("implementColourId", null);
  };

  const handleColourChange = (opt: any) => {
    setValue("implementColourId", opt?.id || null, { shouldValidate: true });
  };

  const handleFeedbackChange = (opt: any) => {
    setValue("feedback", opt?.id || "", { shouldValidate: true });
  };

  // Form submission
  const onFormSubmit = async (data: ImplementTestDriveFormData) => {
    if (!leadId) {
      toast.error("Implement lead not selected");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        implementLeadId: leadId,
        implementCategoryId: data.implementCategoryId,
        implementBrandId: data.implementBrandId,
        implementModelId: data.implementModelId,
        implementVariantId: data.implementVariantId,
        implementColourId: data.implementColourId,
        testDriveDate: data.testDriveDate,
        testDriveFromTime: data.testDriveFromTime,
        testDriveToTime: data.testDriveToTime,
        duration: data.duration,
        vehicleSpeedometerRunning: data.vehicleSpeedometerRunning,
        licenceNo: data.licenceNo,
        feedback: data.feedback,
        remarks: data.remarks,
        placeOfTestDrive: data.placeOfTestDrive,
      };

      await apiHelper.post("/implement-test-drives", payload);

      toast.success("Test drive added successfully!");
      if (onSuccess) onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error submitting implement test drive:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to add test drive. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    `dark:bg-dark-800 dark:border-dark-500 dark:text-dark-200 rounded-md border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none ${
      hasError
        ? "border-red-500 dark:border-red-500"
        : "dark:border-dark-500 border-gray-300"
    }`;

  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-100" onClose={onClose}>
        {/* Backdrop */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/30 dark:bg-black/60" />
        </Transition.Child>

        {/* Right side sliding panel */}
        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full sm:pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-300"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-200"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-2xl">
                  <div className="dark:bg-dark-700 flex h-full flex-col bg-white shadow-xl">
                    {/* Header */}
                    <div className="bg-primary-600 dark:bg-primary-700 flex items-center justify-between px-5 py-4">
                      <Dialog.Title className="text-lg font-semibold text-white">
                        Add Implement Test Drive
                      </Dialog.Title>
                      <button
                        onClick={onClose}
                        className="cursor-pointer rounded-full p-1.5 text-white hover:bg-white/10 hover:text-white focus:bg-white/10 active:bg-white/20"
                      >
                        <XMarkIcon className="size-5" />
                      </button>
                    </div>

                    <form
                      onSubmit={handleSubmit(onFormSubmit)}
                      className="flex min-h-0 flex-1 flex-col"
                    >
                      {/* Body */}
                      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {/* Category */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Category <span className="text-red-500">*</span>
                            </label>
                            <Controller
                              name="implementCategoryId"
                              control={control}
                              rules={validationRules.implementCategoryId}
                              render={({ field, fieldState }) => (
                                <Combobox
                                  data={categoryOptions}
                                  displayField="name"
                                  value={
                                    categoryOptions.find(
                                      (o) => o.id === field.value,
                                    ) || null
                                  }
                                  onChange={handleCategoryChange}
                                  placeholder="Select Category"
                                  searchFields={["name"]}
                                  error={fieldState.error?.message}
                                />
                              )}
                            />
                          </div>

                          {/* Brand */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Brand <span className="text-red-500">*</span>
                            </label>
                            <Controller
                              name="implementBrandId"
                              control={control}
                              rules={validationRules.implementBrandId}
                              render={({ field, fieldState }) => (
                                <Combobox
                                  data={brandOptions}
                                  displayField="name"
                                  value={
                                    brandOptions.find(
                                      (o) => o.id === field.value,
                                    ) || null
                                  }
                                  onChange={handleBrandChange}
                                  placeholder={
                                    formCategoryId
                                      ? "Select Brand"
                                      : "First select category"
                                  }
                                  searchFields={["name"]}
                                  disabled={!formCategoryId}
                                  error={fieldState.error?.message}
                                />
                              )}
                            />
                          </div>

                          {/* Model */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Model <span className="text-red-500">*</span>
                            </label>
                            <Controller
                              name="implementModelId"
                              control={control}
                              rules={validationRules.implementModelId}
                              render={({ field, fieldState }) => (
                                <Combobox
                                  data={modelOptions}
                                  displayField="name"
                                  value={
                                    modelOptions.find(
                                      (o) => o.id === field.value,
                                    ) || null
                                  }
                                  onChange={handleModelChange}
                                  placeholder={
                                    formBrandId
                                      ? "Select Model"
                                      : "First select brand"
                                  }
                                  searchFields={["name"]}
                                  disabled={!formBrandId}
                                  error={fieldState.error?.message}
                                />
                              )}
                            />
                          </div>

                          {/* Variant */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Variant <span className="text-red-500">*</span>
                            </label>
                            <Controller
                              name="implementVariantId"
                              control={control}
                              rules={validationRules.implementVariantId}
                              render={({ field, fieldState }) => (
                                <Combobox
                                  data={variantOptions}
                                  displayField="name"
                                  value={
                                    variantOptions.find(
                                      (o) => o.id === field.value,
                                    ) || null
                                  }
                                  onChange={handleVariantChange}
                                  placeholder={
                                    formModelId
                                      ? "Select Variant"
                                      : "First select model"
                                  }
                                  searchFields={["name"]}
                                  disabled={!formModelId}
                                  error={fieldState.error?.message}
                                />
                              )}
                            />
                          </div>

                          {/* Colour */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Colour <span className="text-red-500">*</span>
                            </label>
                            <Controller
                              name="implementColourId"
                              control={control}
                              rules={validationRules.implementColourId}
                              render={({ field, fieldState }) => (
                                <Combobox
                                  data={colourOptions}
                                  displayField="name"
                                  value={
                                    colourOptions.find(
                                      (o) => o.id === field.value,
                                    ) || null
                                  }
                                  onChange={handleColourChange}
                                  placeholder={
                                    formVariantId
                                      ? "Select Colour"
                                      : "First select variant"
                                  }
                                  searchFields={["name"]}
                                  disabled={!formVariantId}
                                  error={fieldState.error?.message}
                                />
                              )}
                            />
                          </div>

                          {/* Test Drive Date */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Test Drive Date{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <Controller
                              name="testDriveDate"
                              control={control}
                              rules={validationRules.testDriveDate}
                              render={({ field, fieldState }) => (
                                <DatePicker
                                  value={field.value}
                                  onChange={(val) => field.onChange(val)}
                                  placeholder="DD-MM-YYYY"
                                  options={{
                                    dateFormat: "d-m-Y",
                                    disableMobile: true,
                                  }}
                                  error={fieldState.error?.message}
                                />
                              )}
                            />
                          </div>

                          {/* From Time */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              From Time <span className="text-red-500">*</span>
                            </label>
                            <Controller
                              name="testDriveFromTime"
                              control={control}
                              rules={validationRules.testDriveFromTime}
                              render={({ field, fieldState }) => (
                                <>
                                  <Timepicker
                                    value={field.value}
                                    onChange={(val) => field.onChange(val)}
                                    placeholder="Select time"
                                  />
                                  {fieldState.error && (
                                    <p className="mt-1 text-xs text-red-500">
                                      {fieldState.error.message}
                                    </p>
                                  )}
                                </>
                              )}
                            />
                          </div>

                          {/* To Time */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              To Time <span className="text-red-500">*</span>
                            </label>
                            <Controller
                              name="testDriveToTime"
                              control={control}
                              rules={validationRules.testDriveToTime}
                              render={({ field, fieldState }) => (
                                <>
                                  <Timepicker
                                    value={field.value}
                                    onChange={(val) => field.onChange(val)}
                                    placeholder="Select time"
                                  />
                                  {fieldState.error && (
                                    <p className="mt-1 text-xs text-red-500">
                                      {fieldState.error.message}
                                    </p>
                                  )}
                                </>
                              )}
                            />
                          </div>

                          {/* Duration */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Duration <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., 30 mins"
                              {...register(
                                "duration",
                                validationRules.duration,
                              )}
                              className={inputClass(!!errors.duration)}
                            />
                            {errors.duration && (
                              <span className="text-xs text-red-500">
                                {errors.duration.message}
                              </span>
                            )}
                          </div>

                          {/* Vehicle Speedometer Running */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Speedometer Running{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              placeholder="Enter reading"
                              {...register(
                                "vehicleSpeedometerRunning",
                                validationRules.vehicleSpeedometerRunning,
                              )}
                              className={inputClass(
                                !!errors.vehicleSpeedometerRunning,
                              )}
                            />
                            {errors.vehicleSpeedometerRunning && (
                              <span className="text-xs text-red-500">
                                {errors.vehicleSpeedometerRunning.message}
                              </span>
                            )}
                          </div>

                          {/* Licence No */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Licence No <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              placeholder="Enter licence number"
                              {...register(
                                "licenceNo",
                                validationRules.licenceNo,
                              )}
                              className={inputClass(!!errors.licenceNo)}
                            />
                            {errors.licenceNo && (
                              <span className="text-xs text-red-500">
                                {errors.licenceNo.message}
                              </span>
                            )}
                          </div>

                          {/* Feedback */}
                          <div className="flex flex-col gap-1">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Feedback <span className="text-red-500">*</span>
                            </label>
                            <Controller
                              name="feedback"
                              control={control}
                              rules={validationRules.feedback}
                              render={({ field, fieldState }) => (
                                <Combobox
                                  data={feedbackOptions}
                                  displayField="name"
                                  value={
                                    feedbackOptions.find(
                                      (f) => f.id === field.value,
                                    ) || null
                                  }
                                  onChange={handleFeedbackChange}
                                  placeholder="Select Feedback"
                                  searchFields={["name"]}
                                  error={fieldState.error?.message}
                                />
                              )}
                            />
                          </div>

                          {/* Remarks - Full Width */}
                          <div className="flex flex-col gap-1 sm:col-span-2">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Remarks
                            </label>
                            <textarea
                              rows={3}
                              placeholder="Enter remarks"
                              {...register("remarks")}
                              className="dark:bg-dark-800 dark:border-dark-500 dark:text-dark-200 rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                          </div>

                          {/* Place of Test Drive - Full Width */}
                          <div className="flex flex-col gap-1 sm:col-span-2">
                            <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                              Mention the Place of Test Drive Given
                            </label>
                            <Controller
                              name="placeOfTestDrive"
                              control={control}
                              render={({ field }) => (
                                <div className="flex gap-6">
                                  {placeOptions.map((option) => (
                                    <label
                                      key={option.id}
                                      className="flex cursor-pointer items-center gap-2 text-sm"
                                    >
                                      <input
                                        type="radio"
                                        value={option.id}
                                        checked={field.value === option.id}
                                        onChange={() =>
                                          field.onChange(option.id)
                                        }
                                        className="h-4 w-4 accent-blue-600"
                                      />
                                      {option.name}
                                    </label>
                                  ))}
                                </div>
                              )}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="dark:border-dark-500 flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
                        <button
                          type="button"
                          onClick={onClose}
                          className="dark:border-dark-500 dark:text-dark-200 dark:hover:bg-dark-600 rounded-lg border border-gray-300 px-6 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          className="bg-primary-600 hover:bg-primary-700 cursor-pointer rounded-lg px-6 py-2 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          {loading ? "Submitting..." : "Submit"}
                        </button>
                      </div>
                    </form>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}