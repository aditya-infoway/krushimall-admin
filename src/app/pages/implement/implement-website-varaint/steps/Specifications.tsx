// Import Dependencies
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm, Resolver } from "react-hook-form";
import { useEffect } from "react";
import { toast } from "sonner";

// Local Imports
import { Button, Input } from "@/components/ui";
import { Combobox } from "@/components/shared/form/Combobox";
import apiHelper from "@/utils/apiHelper";
import { useImplementFormContext } from "../ImplementFormContext";
import {
  ImplementSpecificationsSchema,
  ImplementSpecificationsType,
} from "../schema";

// ----------------------------------------------------------------------
// ⚠️ Apne backend ke hisaab se yahin badlo
// ----------------------------------------------------------------------
const API_BASE = "/equipmentVariant"; // PUT `${API_BASE}/:id/save-step`

// ----------------------------------------------------------------------
// Static Options
// ----------------------------------------------------------------------
const powerRequirementOptions = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];

const powerSourceOptions = [
  { label: "Tractor PTO", value: "tractor_pto" },
  { label: "Electric", value: "electric" },
  { label: "Diesel", value: "diesel" },
  { label: "Petrol", value: "petrol" },
  { label: "Manual", value: "manual" },
  { label: "Hydraulic", value: "hydraulic" },
  { label: "Solar", value: "solar" },
];

// Step 1 jaisi hi list (taaki dono jagah value match kare)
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

const cropTypeOptions = [
  { label: "Wheat", value: "wheat" },
  { label: "Rice", value: "rice" },
  { label: "Maize", value: "maize" },
  { label: "Sorghum", value: "sorghum" },
  { label: "Millet", value: "millet" },
  { label: "Sunflower", value: "sunflower" },
  { label: "Soybean", value: "soybean" },
  { label: "Groundnut", value: "groundnut" },
  { label: "Mustard", value: "mustard" },
  { label: "Cotton", value: "cotton" },
];

const fanTypeOptions = [
  { label: "Centrifugal", value: "centrifugal" },
  { label: "Axial", value: "axial" },
  { label: "Mixed Flow", value: "mixed_flow" },
];

const cleaningSystemOptions = [
  { label: "Air Screen", value: "air_screen" },
  { label: "Chaffer", value: "chaffer" },
  { label: "Sieve", value: "sieve" },
  { label: "Combination", value: "combination" },
];

const pumpTypeOptions = [
  { label: "Diaphragm", value: "diaphragm" },
  { label: "Piston", value: "piston" },
  { label: "Centrifugal", value: "centrifugal" },
  { label: "Rotary", value: "rotary" },
  { label: "Hydraulic", value: "hydraulic" },
];

// ----------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------
const toNum = (v: any) =>
  v === "" || v === null || v === undefined ? null : Number(v);
const toStr = (v: any) =>
  v === "" || v === null || v === undefined ? null : String(v);

// ----------------------------------------------------------------------
interface SpecificationsProps {
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  implementVariantId?: string | null;
  editData?: any;
  isEditMode?: boolean;
}

export function Specifications({
  setCurrentStep,
  implementVariantId,
  editData,
  isEditMode,
}: SpecificationsProps) {
  const implementFormCtx = useImplementFormContext();

  // Implement Type Step 1 me select hota hai - uske hisaab se dynamic block dikhega
  const stepOneType: string =
    implementFormCtx.state.formData.BasicInformation.implementType ||
    editData?.implementType ||
    "";

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
    watch,
  } = useForm<ImplementSpecificationsType>({
    resolver: yupResolver(
      ImplementSpecificationsSchema,
    ) as unknown as Resolver<ImplementSpecificationsType>,
    defaultValues: {
      ...implementFormCtx.state.formData.Specifications,
      implementType: stepOneType,
    },
  });
  const implementType = watch("implementType");
  // ─── Edit mode: DB data se form fill ──────────────────────────────────
  useEffect(() => {
    if (!editData) return;

    reset({
      powerRequirement: editData.powerRequirement ?? "",
      requiredTractorHp: editData.requiredTractorHp ?? "",
      implementType: editData.implementType ?? "",
      powerSource: editData.powerSource ?? "",
      workingWidth: editData.workingWidth ?? "",
      workingCapacity: editData.workingCapacity ?? "",
      workingSpeed: editData.workingSpeed ?? "",
      workingDepth: editData.workingDepth ?? "",
      weight: editData.weight ?? "",

      length: editData.length ?? "",
      width: editData.width ?? "",
      height: editData.height ?? "",

      productionCapacity: editData.productionCapacity ?? "",
      fuelConsumption: editData.fuelConsumption ?? "",
      rpm: editData.rpm ?? "",
      numberOfBladesTinesRotors: editData.numberOfBladesTinesRotors ?? "",
      numberOfRows: editData.numberOfRows ?? "",
      tankCapacity: editData.tankCapacity ?? "",

      threshingCapacity: editData.threshingCapacity ?? "",
      cropType: editData.cropType ?? "",
      drumSize: editData.drumSize ?? "",
      fanType: editData.fanType ?? "",
      cleaningSystem: editData.cleaningSystem ?? "",

      rotorRpm: editData.rotorRpm ?? "",

      sprayWidth: editData.sprayWidth ?? "",
      pumpType: editData.pumpType ?? "",
      nozzleCount: editData.nozzleCount ?? "",
      pressure: editData.pressure ?? "",
    } as any);
  }, [editData, reset]);

  // ─── Submit ────────────────────────────────────────────────────────────
  const onSubmit = async (data: ImplementSpecificationsType) => {
    try {
      if (!implementVariantId) {
        toast.warning(
          "No implement variant found. Please save basic information first.",
        );
        return;
      }

      const payload = {
        powerRequirement: toStr(data.powerRequirement),
        requiredTractorHp: toNum(data.requiredTractorHp),
        implementType: toStr(data.implementType),
        powerSource: toStr(data.powerSource),
        workingWidth: toStr(data.workingWidth),
        workingCapacity: toStr(data.workingCapacity),
        workingSpeed: toStr(data.workingSpeed),
        workingDepth: toStr(data.workingDepth),
        weight: toNum(data.weight),

        length: toNum(data.length),
        width: toNum(data.width),
        height: toNum(data.height),

        productionCapacity: toStr(data.productionCapacity),
        fuelConsumption: toStr(data.fuelConsumption),
        rpm: toNum(data.rpm),
        numberOfBladesTinesRotors: toNum(data.numberOfBladesTinesRotors),
        numberOfRows: toNum(data.numberOfRows),
        tankCapacity: toNum(data.tankCapacity),

        // Thresher
        threshingCapacity: toStr(data.threshingCapacity),
        cropType: toStr(data.cropType),
        drumSize: toStr(data.drumSize),
        fanType: toStr(data.fanType),
        cleaningSystem: toStr(data.cleaningSystem),

        // Rotavator
        rotorRpm: toNum(data.rotorRpm),

        // Sprayer
        sprayWidth: toStr(data.sprayWidth),
        pumpType: toStr(data.pumpType),
        nozzleCount: toNum(data.nozzleCount),
        pressure: toStr(data.pressure),

        currentStep: 1,
      };

      await apiHelper.put(
        `${API_BASE}/${implementVariantId}/save-step`,
        payload,
      );

      implementFormCtx.dispatch({
        type: "SET_FORM_DATA",
        payload: { Specifications: data },
      });

      implementFormCtx.dispatch({
        type: "SET_STEP_STATUS",
        payload: { Specifications: { isDone: true } },
      });

      toast.success("Specifications saved successfully!");
      setCurrentStep(2);
    } catch (error: any) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Failed to save specifications. Please try again.",
      );
    }
  };

  const isThresher = implementType === "thresher";
  const isRotavator = implementType === "rotavator";
  const isSprayer = implementType === "sprayer";

  // ----------------------------------------------------------------------
  return (
    <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
      <div className="mt-6 space-y-8">
        {/* ─── Technical Details ──────────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Technical Details</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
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
                    searchFields={["label"]}
                    placeholder="Select Equipment Type"
                    label="Equipment Type"
                    error={errors?.implementType?.message}
                    onChange={(option: any) => field.onChange(option?.value)}
                  />
                )}
              />
            </div>

            <div>
              <Controller
                name="powerSource"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={powerSourceOptions}
                    value={
                      powerSourceOptions.find(
                        (item) => item.value === field.value,
                      ) || null
                    }
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Select Power Source"
                    label="Power Source"
                    error={errors?.powerSource?.message}
                    onChange={(option: any) => field.onChange(option?.value)}
                  />
                )}
              />
            </div>

            <div>
              <Controller
                name="powerRequirement"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={powerRequirementOptions}
                    value={
                      powerRequirementOptions.find(
                        (item) => item.value === field.value,
                      ) || null
                    }
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Select PTO Requirement"
                    label="PTO Requirement"
                    error={errors?.powerRequirement?.message}
                    onChange={(option: any) => field.onChange(option?.value)}
                  />
                )}
              />
            </div>

            <Input
              {...register("requiredTractorHp")}
              type="number"
              label="Required Tractor HP"
              placeholder="Enter required HP"
              error={errors?.requiredTractorHp?.message}
            />
          </div>
        </div>

        {/* ─── Dimensions & Weight ────────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Dimensions & Weight</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              {...register("workingWidth")}
              type="number"
              step="any"
              label="Working Width (m)"
              placeholder="Enter working width"
              error={errors?.workingWidth?.message}
            />
            <Input
              {...register("workingDepth")}
              type="number"
              step="any"
              label="Working Depth (cm)"
              placeholder="Enter working depth"
              error={errors?.workingDepth?.message}
            />
            <Input
              {...register("weight")}
              type="number"
              step="any"
              label="Weight (kg)"
              placeholder="Enter weight"
              error={errors?.weight?.message}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Input
              {...register("length")}
              type="number"
              step="any"
              label="Length (m)"
              placeholder="Enter length"
              error={errors?.length?.message}
            />
            <Input
              {...register("width")}
              type="number"
              step="any"
              label="Width (m)"
              placeholder="Enter width"
              error={errors?.width?.message}
            />
            <Input
              {...register("height")}
              type="number"
              step="any"
              label="Height (m)"
              placeholder="Enter height"
              error={errors?.height?.message}
            />
          </div>
        </div>

        {/* ─── Performance & Capacity ─────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Performance & Capacity</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              {...register("workingCapacity")}
              type="number"
              step="any"
              label="Working Capacity (acres/hr)"
              placeholder="Enter working capacity"
              error={errors?.workingCapacity?.message}
            />
            <Input
              {...register("workingSpeed")}
              type="number"
              step="any"
              label="Working Speed (km/hr)"
              placeholder="Enter working speed"
              error={errors?.workingSpeed?.message}
            />
            <Input
              {...register("productionCapacity")}
              type="number"
              step="any"
              label="Production / Output Capacity"
              placeholder="Enter output capacity"
              error={errors?.productionCapacity?.message}
            />
            <Input
              {...register("fuelConsumption")}
              type="number"
              step="any"
              label="Fuel Consumption (ltr/hr)"
              placeholder="Enter fuel consumption"
              error={errors?.fuelConsumption?.message}
            />
          </div>
        </div>

        {/* ─── Technical Specifications ───────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">
            Technical Specifications
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              {...register("rpm")}
              type="number"
              label="RPM"
              placeholder="Enter RPM"
              error={errors?.rpm?.message}
            />
            <Input
              {...register("numberOfBladesTinesRotors")}
              type="number"
              label="Number of Blades / Tines / Rotors"
              placeholder="Enter number"
              error={errors?.numberOfBladesTinesRotors?.message}
            />
            <Input
              {...register("numberOfRows")}
              type="number"
              label="Number of Rows"
              placeholder="Enter number of rows"
              error={errors?.numberOfRows?.message}
            />
            <Input
              {...register("tankCapacity")}
              type="number"
              step="any"
              label="Tank Capacity (ltr)"
              placeholder="Enter tank capacity"
              error={errors?.tankCapacity?.message}
            />
          </div>
        </div>

        {/* ─── Thresher ───────────────────────────────────────────── */}
        {isThresher && (
          <div>
            <h3 className="mb-4 text-lg font-semibold">
              Thresher Specifications
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Input
                {...register("threshingCapacity")}
                type="number"
                step="any"
                label="Threshing Capacity (kg/hr)"
                placeholder="Enter threshing capacity"
                error={errors?.threshingCapacity?.message}
              />

              <div>
                <Controller
                  name="cropType"
                  control={control}
                  render={({ field }) => (
                    <Combobox
                      data={cropTypeOptions}
                      value={
                        cropTypeOptions.find(
                          (item) => item.value === field.value,
                        ) || null
                      }
                      displayField="label"
                      searchFields={["label"]}
                      placeholder="Select Crop Type"
                      label="Crop Type"
                      error={errors?.cropType?.message}
                      onChange={(option: any) => field.onChange(option?.value)}
                    />
                  )}
                />
              </div>

              <Input
                {...register("drumSize")}
                type="number"
                step="any"
                label="Drum Size (mm)"
                placeholder="Enter drum size"
                error={errors?.drumSize?.message}
              />

              <div>
                <Controller
                  name="fanType"
                  control={control}
                  render={({ field }) => (
                    <Combobox
                      data={fanTypeOptions}
                      value={
                        fanTypeOptions.find(
                          (item) => item.value === field.value,
                        ) || null
                      }
                      displayField="label"
                      searchFields={["label"]}
                      placeholder="Select Fan Type"
                      label="Fan Type"
                      error={errors?.fanType?.message}
                      onChange={(option: any) => field.onChange(option?.value)}
                    />
                  )}
                />
              </div>

              <div>
                <Controller
                  name="cleaningSystem"
                  control={control}
                  render={({ field }) => (
                    <Combobox
                      data={cleaningSystemOptions}
                      value={
                        cleaningSystemOptions.find(
                          (item) => item.value === field.value,
                        ) || null
                      }
                      displayField="label"
                      searchFields={["label"]}
                      placeholder="Select Cleaning System"
                      label="Cleaning System"
                      error={errors?.cleaningSystem?.message}
                      onChange={(option: any) => field.onChange(option?.value)}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        )}

        {/* ─── Rotavator ──────────────────────────────────────────── */}
        {isRotavator && (
          <div>
            <h3 className="mb-4 text-lg font-semibold">
              Rotavator Specifications
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Input
                {...register("rotorRpm")}
                type="number"
                label="Rotor RPM"
                placeholder="Enter rotor RPM"
                error={errors?.rotorRpm?.message}
              />
            </div>
          </div>
        )}

        {/* ─── Sprayer ────────────────────────────────────────────── */}
        {isSprayer && (
          <div>
            <h3 className="mb-4 text-lg font-semibold">
              Sprayer Specifications
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Input
                {...register("sprayWidth")}
                type="number"
                step="any"
                label="Spray Width (m)"
                placeholder="Enter spray width"
                error={errors?.sprayWidth?.message}
              />

              <div>
                <Controller
                  name="pumpType"
                  control={control}
                  render={({ field }) => (
                    <Combobox
                      data={pumpTypeOptions}
                      value={
                        pumpTypeOptions.find(
                          (item) => item.value === field.value,
                        ) || null
                      }
                      displayField="label"
                      searchFields={["label"]}
                      placeholder="Select Pump Type"
                      label="Pump Type"
                      error={errors?.pumpType?.message}
                      onChange={(option: any) => field.onChange(option?.value)}
                    />
                  )}
                />
              </div>

              <Input
                {...register("nozzleCount")}
                type="number"
                label="Nozzle Count"
                placeholder="Enter nozzle count"
                error={errors?.nozzleCount?.message}
              />
              <Input
                {...register("pressure")}
                type="number"
                step="any"
                label="Pressure (bar)"
                placeholder="Enter pressure"
                error={errors?.pressure?.message}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-between">
        <Button
          type="button"
          variant="outlined"
          className="min-w-28"
          onClick={() => setCurrentStep(0)}
        >
          Previous
        </Button>
        <Button type="submit" className="min-w-28" color="primary">
          {isEditMode ? "Update & Next" : "Save & Next"}
        </Button>
      </div>
    </form>
  );
}