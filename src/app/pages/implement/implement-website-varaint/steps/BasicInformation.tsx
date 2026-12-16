// Import Dependencies
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, Resolver, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Country, State, City } from "country-state-city";
import { toast } from "sonner";

// Local Imports
import { Button, Input } from "@/components/ui";
import { DatePicker } from "@/components/shared/form/Datepicker";
import { Combobox } from "@/components/shared/form/Combobox";
import apiHelper from "@/utils/apiHelper";
import { useImplementFormContext } from "../ImplementFormContext";
import {
  ImplementBasicInformationSchema,
  ImplementBasicInformationType,
} from "../schema";

// ----------------------------------------------------------------------
// ⚠️ Apne backend ke hisaab se yahin badlo
// ----------------------------------------------------------------------
const API = {
  base: "/equipmentVariant", // POST create, PUT `${base}/:id/save-step`
  category: "/implement-category",
  brand: "/implement-brand",
  model: "/implement-model",
  variant: "/implement-variant-master",
};

// ----------------------------------------------------------------------
// Static Options (vendor form ke same)
// ----------------------------------------------------------------------
const implementTypeOptions = [
  { label: "Thresher", value: "thresher" },
  { label: "Rotavator", value: "rotavator" },
  { label: "Sprayer", value: "sprayer" },
  { label: "Cultivator", value: "cultivator" },
  { label: "Seed Drill", value: "seed_drill" },
  { label: "MB Plough", value: "mb_plough" },
  { label: "Trolley", value: "trolley" },
  { label: "Trailer", value: "trailer" },
  { label: "Other", value: "other" },
];

const equipmentConditionOptions = [
  { label: "New", value: "new" },
  { label: "Used", value: "used" },
];

const sellerTypeOptions = [
  { label: "Farmer", value: "farmer" },
  { label: "Dealer", value: "dealer" },
  { label: "Individual", value: "individual" },
];

const ownerTypeOptions = [
  { label: "First Owner", value: "first_owner" },
  { label: "Second Owner", value: "second_owner" },
  { label: "Third Owner", value: "third_owner" },
];

const usageOptions = [
  { label: "Farming", value: "farming" },
  { label: "Commercial", value: "commercial" },
  { label: "Rent", value: "rent" },
];

const yesNoOptions = [
  { label: "Yes", value: true },
  { label: "No", value: false },
];

// ----------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------
const unwrap = (res: any) => {
  const data = res?.data?.data || res?.data || res;
  return Array.isArray(data) ? data : [];
};

const formatLocalDate = (date: Date | null): string => {
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseLocalDate = (dateStr: string): Date | undefined => {
  if (!dateStr) return undefined;
  return new Date(dateStr + "T00:00:00");
};

// ----------------------------------------------------------------------
interface BasicInformationProps {
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  implementVariantId: string | null;
  setImplementVariantId: React.Dispatch<React.SetStateAction<string | null>>;
  editData: any;
  setEditData: React.Dispatch<React.SetStateAction<any>>;
}

export function BasicInformation({
  setCurrentStep,
  implementVariantId,
  setImplementVariantId,
  editData,
}: BasicInformationProps) {
  const implementFormCtx = useImplementFormContext();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    watch,
    setValue,
    reset,
  } = useForm<ImplementBasicInformationType>({
    resolver: yupResolver(
      ImplementBasicInformationSchema,
    ) as unknown as Resolver<ImplementBasicInformationType>,
    defaultValues: implementFormCtx.state.formData.BasicInformation,
  });

  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [highlightCount, setHighlightCount] = useState(5);

  const categoryId = watch("categoryId");
  const brandId = watch("brandId");
  const modelId = watch("modelId");
  const country = watch("country") || "";
  const watchState = watch("state") || "";
  const watchDistrict = watch("district") || "";

  // ─── Masters load ──────────────────────────────────────────────────────
  const loadMasters = async () => {
    try {
      const [categoryRes, brandRes, modelRes, variantRes] = await Promise.all([
        apiHelper.get(API.category),
        apiHelper.get(API.brand),
        apiHelper.get(API.model),
        apiHelper.get(API.variant),
      ]);

      const onlyActive = (list: any[]) =>
        list.filter((i: any) => i.status === "ACTIVE");

      setCategories(onlyActive(unwrap(categoryRes)));
      setBrands(onlyActive(unwrap(brandRes)));
      setModels(onlyActive(unwrap(modelRes)));
      setVariants(onlyActive(unwrap(variantRes)));
    } catch (error) {
      console.error("Failed to load implement masters:", error);
    }
  };

  useEffect(() => {
    loadMasters();
  }, []);

  // ─── Cascade filters: Category > Brand > Model > Variant ──────────────
  const filteredBrands = brands.filter(
    (item) => Number(item.categoryId) === Number(categoryId),
  );
  const filteredModels = models.filter(
    (item) => Number(item.brandId) === Number(brandId),
  );
  const filteredVariants = variants.filter(
    (item) =>
      Number(item.categoryId) === Number(categoryId) &&
      Number(item.brandId) === Number(brandId) &&
      Number(item.modelId) === Number(modelId),
  );

  // ─── Edit mode: DB data se form fill ──────────────────────────────────
   useEffect(() => {
    if (!editData) return;

    // Saved highlights 5 se zyada hon to utne hi input dikhao
    const maxSavedHighlight = Object.keys(editData).reduce((max, key) => {
      if (!/^highlight\d+$/.test(key) || !editData[key]) return max;
      return Math.max(max, Number(key.replace("highlight", "")));
    }, 0);
    if (maxSavedHighlight > 5) setHighlightCount(maxSavedHighlight);

    reset({
      categoryId: editData.categoryId ?? "",
      // implementType nahi mila to equipmentType (vendor wale records) lo
      implementType: editData.implementType ?? editData.equipmentType ?? "",
      brandId: editData.brandId ?? "",
      modelId: editData.modelId ?? "",
      variantId: editData.variantId ?? "",

      displayName: editData.displayName ?? "",
      manufacturingYear: editData.manufacturingYear
        ? String(editData.manufacturingYear).split("T")[0]
        : "",
      purchaseYear: editData.purchaseYear
        ? String(editData.purchaseYear).split("T")[0]
        : "",
      equipmentCondition: editData.equipmentCondition ?? "",
      serialNumber: editData.serialNumber ?? "",
      productCode: editData.productCode ?? "",
      color: editData.color ?? "",

      highlights: {
        highlight1: editData.highlight1 ?? "",
        highlight2: editData.highlight2 ?? "",
        highlight3: editData.highlight3 ?? "",
        highlight4: editData.highlight4 ?? "",
        highlight5: editData.highlight5 ?? "",
      },

      country: editData.country ?? "",
      state: editData.state ?? "",
      district: editData.district ?? "",
      taluka: editData.taluka ?? "",
      village: editData.village ?? "",

      sellerType: editData.sellerType ?? "",
      ownerType: editData.ownerType ?? "",
      ownershipProofAvailable: Boolean(editData.ownershipProofAvailable),
      usage: editData.usage ?? "",
    });
  }, [editData, reset]);

  // ─── Submit ────────────────────────────────────────────────────────────
  const onSubmit = async (data: ImplementBasicInformationType) => {
    try {
      // Selected master ke naam nikalo (website/list text columns se padhte hain)
      const selectedBrand = brands.find(
        (b: any) => Number(b.id) === Number(data.brandId),
      );
      const selectedModel = models.find(
        (m: any) => Number(m.id) === Number(data.modelId),
      );
      const selectedVariant = variants.find(
        (v: any) => Number(v.id) === Number(data.variantId),
      );

      const payload = {
        categoryId: data.categoryId ? Number(data.categoryId) : null,
        implementType: data.implementType,
        equipmentType: data.implementType, // 👈 NEW
        brandId: data.brandId ? Number(data.brandId) : null,
        brand: selectedBrand?.brandName || "", // 👈 NEW
        modelId: data.modelId ? Number(data.modelId) : null,
        model: selectedModel?.modelName || "", // 👈 NEW
        variantId: data.variantId ? Number(data.variantId) : null,
        variant: selectedVariant?.variantName || "", // 👈 NEW

        displayName: data.displayName?.trim() || "",
        manufacturingYear: data.manufacturingYear || null,
        purchaseYear: data.purchaseYear || null,
        equipmentCondition: data.equipmentCondition || "",
        serialNumber: data.serialNumber || "",
        productCode: data.productCode || "",
        color: data.color || "",

        highlight1: data.highlights?.highlight1 || "",
        highlight2: data.highlights?.highlight2 || "",
        highlight3: data.highlights?.highlight3 || "",
        highlight4: data.highlights?.highlight4 || "",
        highlight5: data.highlights?.highlight5 || "",

        country: data.country || "",
        state: data.state || "",
        district: data.district || "",
        taluka: data.taluka || "",
        village: data.village || "",

        sellerType: data.sellerType || "",
        ownerType: data.ownerType || "",
        ownershipProofAvailable: Boolean(data.ownershipProofAvailable),
        usage: data.usage || "",

        currentStep: 0,
      };

      if (implementVariantId) {
        // UPDATE - existing record (edit mode ya pehle se bana hua record)
        await apiHelper.put(
          `${API.base}/${implementVariantId}/save-step`,
          payload,
        );
      } else {
        // CREATE - sirf tab jab genuinely naya record ban raha ho
        const res = await apiHelper.post(API.base, payload);
        const newId = res?.data?.id ?? res?.data?.data?.id;
        setImplementVariantId(String(newId));
      }

      implementFormCtx.dispatch({
        type: "SET_FORM_DATA",
        payload: { BasicInformation: data },
      });

      implementFormCtx.dispatch({
        type: "SET_STEP_STATUS",
        payload: { BasicInformation: { isDone: true } },
      });

      toast.success("Basic information saved successfully!");
      setCurrentStep(1);
    } catch (error: any) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Failed to save basic information. Please try again.",
      );
    }
  };

  // ─── Location options ─────────────────────────────────────────────────
  const countryOptions = Country.getAllCountries().map((c) => ({
    value: c.isoCode,
    label: c.name,
  }));

  const stateOptions = country
    ? State.getStatesOfCountry(country).map((s) => ({
        value: s.isoCode,
        label: s.name,
      }))
    : [];

  // Taluka / Village ka alag data library mein nahi hota (vendor form ki tarah same list)
  const cityOptions =
    country && watchState
      ? City.getCitiesOfState(country, watchState).map((c) => ({
          value: c.name,
          label: c.name,
        }))
      : [];

  // ----------------------------------------------------------------------
  return (
    <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
      <div className="mt-6 space-y-6">
        {/* ─── Equipment Details ───────────────────────────────────── */}
        <div>
          {/* <h3 className="mb-4 text-lg font-semibold">Equipment Details</h3> */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Category */}
            <Controller
              name="categoryId"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={categories}
                  value={
                    categories.find(
                      (item: any) => Number(item.id) === Number(field.value),
                    ) || null
                  }
                  displayField="categoryName"
                  placeholder="Select Category"
                  label="Implement  Category *"
                  error={errors.categoryId?.message}
                  searchFields={["categoryName"]}
                  onChange={(option: any) => {
                    field.onChange(option?.id ?? "");
                    setValue("brandId", "");
                    setValue("modelId", "");
                    setValue("variantId", "");
                  }}
                />
              )}
            />

            {/* Equipment Type */}
            <Controller
              name="implementType"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={implementTypeOptions}
                  value={
                    implementTypeOptions.find(
                      (item) => item.value === field.value,
                    ) || null
                  }
                  displayField="label"
                  placeholder="Select Implement Type"
                  searchFields={["label"]}
                  label="Implement Type *"
                  error={errors.implementType?.message}
                  onChange={(option: any) => field.onChange(option?.value ?? "")}
                />
              )}
            />

            {/* Brand */}
            <Controller
              name="brandId"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={filteredBrands}
                  value={
                    filteredBrands.find(
                      (item: any) => Number(item.id) === Number(field.value),
                    ) || null
                  }
                  displayField="brandName"
                  placeholder="Select Brand"
                  label="Brand *"
                  error={errors.brandId?.message}
                  searchFields={["brandName"]}
                  onChange={(option: any) => {
                    field.onChange(option?.id ?? "");
                    setValue("modelId", "");
                    setValue("variantId", "");
                  }}
                />
              )}
            />

            {/* Model */}
            <Controller
              name="modelId"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={filteredModels}
                  value={
                    filteredModels.find(
                      (item: any) => Number(item.id) === Number(field.value),
                    ) || null
                  }
                  displayField="modelName"
                  placeholder="Select Model"
                  label="Model *"
                  searchFields={["modelName"]}
                  error={errors.modelId?.message}
                  onChange={(option: any) => {
                    field.onChange(option?.id ?? "");
                    setValue("variantId", "");
                  }}
                />
              )}
            />

            {/* Variant / Version */}
            <Controller
              name="variantId"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={filteredVariants}
                  value={
                    filteredVariants.find(
                      (item: any) => Number(item.id) === Number(field.value),
                    ) || null
                  }
                  displayField="variantName"
                  placeholder={
                    modelId ? "Select Variant / Version" : "Select Model first"
                  }
                  label="Variant / Version"
                  searchFields={["variantName"]}
                  error={errors.variantId?.message}
                  disabled={!modelId}
                  onChange={(option: any) => field.onChange(option?.id ?? "")}
                />
              )}
            />

            {/* Display Name */}
            <Input
              {...register("displayName")}
              label="Display Name *"
              placeholder="Enter display name"
              error={errors?.displayName?.message}
            />

            {/* Manufacturing Year */}
            <Controller
              name="manufacturingYear"
              control={control}
              render={({ field }) => (
                <DatePicker
                  value={field.value ? parseLocalDate(field.value) : undefined}
                  onChange={(selectedDates: Date[]) =>
                    field.onChange(formatLocalDate(selectedDates[0] || null))
                  }
                  label="Manufacturing Year *"
                  error={errors?.manufacturingYear?.message}
                  options={{ disableMobile: true }}
                  placeholder="Select manufacturing date"
                />
              )}
            />

            {/* Purchase Year */}
            <Controller
              name="purchaseYear"
              control={control}
              render={({ field }) => (
                <DatePicker
                  value={field.value ? parseLocalDate(field.value) : undefined}
                  onChange={(selectedDates: Date[]) =>
                    field.onChange(formatLocalDate(selectedDates[0] || null))
                  }
                  label="Purchase Year"
                  error={errors?.purchaseYear?.message}
                  options={{ disableMobile: true }}
                  placeholder="Select purchase date"
                />
              )}
            />

            {/* Equipment Condition */}
            <Controller
              name="equipmentCondition"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={equipmentConditionOptions}
                  value={
                    equipmentConditionOptions.find(
                      (item) => item.value === field.value,
                    ) || null
                  }
                  displayField="label"
                  searchFields={["label"]}
                  placeholder="New / Used"
                  label="Implement Condition  *"
                  error={errors.equipmentCondition?.message}
                  onChange={(option: any) => field.onChange(option?.value ?? "")}
                />
              )}
            />

            {/* Serial Number */}
            <Input
              {...register("serialNumber")}
              label="Serial Number"
              placeholder="Enter serial number"
              error={errors?.serialNumber?.message}
            />

            {/* Product Code / SKU */}
            <Input
              {...register("productCode")}
              label="Product Code / SKU"
              placeholder="Enter product code / SKU"
              error={errors?.productCode?.message}
            />

            {/* Color */}
            <Input
              {...register("color")}
              label="Color"
              placeholder="Enter color"
              error={errors?.color?.message}
            />
          </div>
        </div>

        {/* ─── Key Highlights ───────────────────────────────────────── */}
        <div className="border-y border-gray-500 py-8">
          <h3 className="mb-2 text-lg font-semibold">Key Highlights</h3>
          <p className="mb-6 text-sm text-gray-500">
            Add key highlights about this equipment
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: highlightCount }, (_, index) => (
              <Input
                key={index}
                {...register(`highlights.highlight${index + 1}` as any)}
                label={`Highlight ${index + 1}`}
                placeholder="Enter highlight"
              />
            ))}
          </div>

          <Button
            type="button"
            className="mt-4"
            onClick={() => setHighlightCount((prev) => prev + 1)}
          >
            + Add Another Highlight
          </Button>
        </div>

        {/* ─── Location ─────────────────────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Location</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {/* Country */}
            <Controller
              name="country"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={countryOptions}
                  displayField="label"
                  searchFields={["label"]}
                  placeholder="Search Country"
                  label="Country *"
                  value={
                    countryOptions.find(
                      (option) => option.value === field.value,
                    ) || null
                  }
                  error={errors.country?.message}
                  onChange={(selected: any) => {
                    field.onChange(selected?.value || "");
                    setValue("state", "");
                    setValue("district", "");
                    setValue("taluka", "");
                    setValue("village", "");
                  }}
                />
              )}
            />

            {/* State */}
            <div className={!country ? "pointer-events-none opacity-60" : ""}>
              <Controller
                name="state"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={stateOptions}
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Search State"
                    label="State *"
                    value={
                      stateOptions.find(
                        (option) => option.value === field.value,
                      ) || null
                    }
                    error={errors.state?.message}
                    onChange={(selected: any) => {
                      field.onChange(selected?.value || "");
                      setValue("district", "");
                      setValue("taluka", "");
                      setValue("village", "");
                    }}
                  />
                )}
              />
            </div>

            {/* District */}
            <div className={!watchState ? "pointer-events-none opacity-60" : ""}>
              <Controller
                name="district"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={cityOptions}
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Search District"
                    label="District *"
                    value={
                      cityOptions.find(
                        (option) => option.value === field.value,
                      ) || null
                    }
                    error={errors.district?.message}
                    onChange={(selected: any) => {
                      field.onChange(selected?.value || "");
                      setValue("taluka", "");
                      setValue("village", "");
                    }}
                  />
                )}
              />
            </div>

            {/* Taluka */}
            <div
              className={!watchDistrict ? "pointer-events-none opacity-60" : ""}
            >
              <Controller
                name="taluka"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={cityOptions}
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Search Taluka"
                    label="Taluka"
                    value={
                      cityOptions.find(
                        (option) => option.value === field.value,
                      ) || null
                    }
                    error={errors.taluka?.message}
                    onChange={(selected: any) =>
                      field.onChange(selected?.value || "")
                    }
                  />
                )}
              />
            </div>

            {/* Village */}
            <div
              className={!watchDistrict ? "pointer-events-none opacity-60" : ""}
            >
              <Controller
                name="village"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={cityOptions}
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Search Village"
                    label="Village"
                    value={
                      cityOptions.find(
                        (option) => option.value === field.value,
                      ) || null
                    }
                    error={errors.village?.message}
                    onChange={(selected: any) =>
                      field.onChange(selected?.value || "")
                    }
                  />
                )}
              />
            </div>
          </div>
        </div>

        {/* ─── Seller Details ───────────────────────────────────────── */}
        <div className="border-y border-gray-500 py-8">
          <h3 className="mb-4 text-lg font-semibold">Seller Details</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Controller
              name="sellerType"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={sellerTypeOptions}
                  value={
                    sellerTypeOptions.find((o) => o.value === field.value) ||
                    null
                  }
                  displayField="label"
                  searchFields={["label"]}
                  placeholder="Select Seller Type"
                  label="Seller Type *"
                  error={errors.sellerType?.message}
                  onChange={(option: any) => field.onChange(option?.value ?? "")}
                />
              )}
            />

            <Controller
              name="ownerType"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={ownerTypeOptions}
                  value={
                    ownerTypeOptions.find((o) => o.value === field.value) ||
                    null
                  }
                  displayField="label"
                  searchFields={["label"]}
                  placeholder="Select Ownership"
                  label="Ownership *"
                  error={errors.ownerType?.message}
                  onChange={(option: any) => field.onChange(option?.value ?? "")}
                />
              )}
            />

            <Controller
              name="ownershipProofAvailable"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={yesNoOptions}
                  value={
                    yesNoOptions.find((o) => o.value === field.value) || null
                  }
                  displayField="label"
                  searchFields={["label"]}
                  placeholder="Select"
                  label="Ownership Proof Available"
                  error={errors.ownershipProofAvailable?.message}
                  onChange={(option: any) =>
                    field.onChange(option?.value ?? false)
                  }
                />
              )}
            />

            <Controller
              name="usage"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={usageOptions}
                  value={
                    usageOptions.find((o) => o.value === field.value) || null
                  }
                  displayField="label"
                  searchFields={["label"]}
                  placeholder="Select Usage"
                  label="Usage *"
                  error={errors.usage?.message}
                  onChange={(option: any) => field.onChange(option?.value ?? "")}
                />
              )}
            />
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end space-x-3">
        <Button type="button" className="min-w-28" onClick={() => navigate(-1)}>
          Cancel
        </Button>
        <Button type="submit" className="min-w-28" color="primary">
          {implementVariantId ? "Update & Next" : "Save & Next"}
        </Button>
      </div>
    </form>
  );
}