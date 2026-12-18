// src/app/pages/admin/equipment/components/steps/PriceLocation.tsx
// Import Dependencies
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, Resolver, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { Country, State, City } from "country-state-city";
import { MapPinned } from "lucide-react";
import { toast } from "sonner";

// Local Imports
import { Button, Input } from "@/components/ui";
import { Combobox } from "@/components/shared/form/Combobox";
import apiHelper from "@/utils/apiHelper";
import {
  EquipmentPriceLocationSchema,
  EquipmentPriceLocationType,
} from "../schema";

// ----------------------------------------------------------------------
// ⚠️ Admin API base
// ----------------------------------------------------------------------
const API = {
  base: "/equipmentVariant",
};

// Leaflet icon setup
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function LocationMarker({
  position,
  setPosition,
}: {
  position: [number, number];
  setPosition: React.Dispatch<React.SetStateAction<[number, number]>>;
}) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  return (
    <Marker
      position={position}
      draggable
      eventHandlers={{
        dragend: (e) => {
          const latlng = (e.target as any).getLatLng();
          setPosition([latlng.lat, latlng.lng]);
        },
      }}
    />
  );
}

// ----------------------------------------------------------------------
// Static Options
// ----------------------------------------------------------------------
const yesNoOptions = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];

const negotiableOptions = [
  { label: "Select", value: "" },
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];

// ----------------------------------------------------------------------
interface PriceLocationProps {
  setCurrentStep?: React.Dispatch<React.SetStateAction<number>>;
  step?: number;
  onComplete?: (step: number) => void;
  onProductSaved?: (data: any) => void;
  productData?: any;
  isEdit?: boolean;
  isEditMode?: boolean;
  equipmentVariantId?: string | null;
    implementVariantId?: number | string | null;
  editData?: any;
}

export function PriceLocation({
  setCurrentStep,
  step,
  onComplete,
  onProductSaved,
  productData,
  isEdit,
  isEditMode,
  equipmentVariantId,
   implementVariantId,
  editData,
}: PriceLocationProps) {
  const navigate = useNavigate();

  const [position, setPosition] = useState<[number, number]>([
    22.3039, 70.8022,
  ]);
  const [country, setCountry] = useState("IN");
  const [selectedState, setSelectedState] = useState("");

  const editFlag = isEdit || isEditMode;
  const resolveId = () =>
  implementVariantId ||
  equipmentVariantId ||
  (editFlag ? productData?.id || editData?.id : null) ||
  localStorage.getItem("implementWebsiteVariantId");
const {
  register,
  handleSubmit,
  formState: { errors },
  control,
  reset,
  setValue,
} = useForm<EquipmentPriceLocationType>({
  resolver: yupResolver(
    EquipmentPriceLocationSchema,
  ) as unknown as Resolver<EquipmentPriceLocationType>,
  defaultValues: { country: "IN" } as any,
});

  // ─── Edit mode: DB data se form fill ──────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
          const id = resolveId();
        if (!id) return;

        const res = await apiHelper.get(`${API.base}/${id}`);
        const data = res?.data?.data || res?.data;
        if (!data) return;

        reset({
          expectedPrice: data.expectedPrice ?? "",
          negotiable: data.negotiable ?? "",
          exchangeAvailable: data.exchangeAvailable ?? "",
          financeAvailable: data.financeAvailable ?? "",
          country: data.country ?? "IN",
          state: data.state ?? "",
          district: data.district ?? "",
          taluka: data.taluka ?? "",
          village: data.village ?? "",
          pincode: data.pincode ?? "",
          landmark: data.landmark ?? "",
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
        } as any);

        setCountry(data.country || "IN");
        setSelectedState(data.state || "");

        if (data.latitude != null && data.longitude != null) {
          setPosition([Number(data.latitude), Number(data.longitude)]);
        }
      } catch (error) {
        console.log("Price location fetch error", error);
      }
    };

    load();
  }, [implementVariantId, equipmentVariantId, productData, editData, editFlag, reset]);

  // ─── Submit ────────────────────────────────────────────────────────────
  const onSubmit = async (data: EquipmentPriceLocationType) => {
    try {
         const id = resolveId();

      if (!id) {
        toast.warning("Please save basic information first.");
        return;
      }

      const payload = {
        expectedPrice: data.expectedPrice ? Number(data.expectedPrice) : null,
        negotiable: data.negotiable,
        exchangeAvailable: data.exchangeAvailable,
        financeAvailable: data.financeAvailable,
        country: country || "IN",
        state: data.state,
        district: data.district,
        taluka: data.taluka,
        village: data.village,
        pincode: data.pincode,
        landmark: data.landmark,
        latitude: position[0],
        longitude: position[1],
        currentStep: 4,
      };

      await apiHelper.put(`${API.base}/${id}/save-step`, payload);

      toast.success("Price and location details saved!");

  onProductSaved?.({ ...payload, id });
if (onComplete) onComplete(4);
if (setCurrentStep) setCurrentStep(5);
    } catch (error: any) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Failed to save price and location details.",
      );
    }
  };

const handlePrevious = () => {
  if (setCurrentStep) setCurrentStep(3); // Parts & Service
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

  const districtOptions =
    country && selectedState
      ? City.getCitiesOfState(country, selectedState).map((c) => ({
          value: c.name,
          label: c.name,
        }))
      : [];

  return (
  <form
  onSubmit={handleSubmit(onSubmit, (errs) => {
    console.log("VALIDATION ERRORS:", errs);
    toast.error("Please fill all required fields");
  })}
  autoComplete="off"
>
      <div className="mt-6 space-y-8">
        {/* ─── Price ───────────────────────────────────────────────── */}
        <div className="border-b border-gray-500 pb-8">
          <h3 className="mb-4 text-lg font-semibold">Price</h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Input
              {...register("expectedPrice")}
              type="number"
              label="Expected Price *"
              placeholder="Enter expected price"
              error={errors?.expectedPrice?.message}
            />

            <Controller
              name="negotiable"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={negotiableOptions}
                  value={
                    negotiableOptions.find(
                      (item) => item.value === field.value,
                    ) || null
                  }
                  displayField="label"
                  searchFields={["label"]}
                  placeholder="Select"
                  label="Negotiable"
                  error={errors.negotiable?.message}
                  onChange={(option: any) =>
                    field.onChange(option?.value ?? "")
                  }
                />
              )}
            />

            <Controller
              name="exchangeAvailable"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={yesNoOptions}
                  value={
                    yesNoOptions.find((item) => item.value === field.value) ||
                    null
                  }
                  displayField="label"
                  searchFields={["label"]}
                  placeholder="Select"
                  label="Exchange Available"
                  error={errors.exchangeAvailable?.message}
                  onChange={(option: any) =>
                    field.onChange(option?.value ?? "")
                  }
                />
              )}
            />

            <Controller
              name="financeAvailable"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={yesNoOptions}
                  value={
                    yesNoOptions.find((item) => item.value === field.value) ||
                    null
                  }
                  displayField="label"
                  searchFields={["label"]}
                  placeholder="Select"
                  label="Finance Available"
                  error={errors.financeAvailable?.message}
                  onChange={(option: any) =>
                    field.onChange(option?.value ?? "")
                  }
                />
              )}
            />
          </div>
        </div>

        {/* ─── Location ────────────────────────────────────────────── */}
        <div className="border-b border-gray-500 pb-8">
          <h3 className="mb-4 text-lg font-semibold">Location</h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Country */}
            <div>
              <label className="mb-1 block text-sm font-medium">Country</label>
              <Combobox
                data={countryOptions}
                value={
                  countryOptions.find((o) => o.value === country) || null
                }
                displayField="label"
                searchFields={["label"]}
                placeholder="Search Country"
               onChange={(selected: any) => {
  const code = selected?.value || "";
  setCountry(code);
  setValue("country" as any, code, { shouldValidate: true });
  setSelectedState("");
  setValue("state" as any, "");
  setValue("district" as any, "");
}}
              />
            </div>

            {/* State */}
            <div>
              <Controller
                name="state"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={stateOptions}
                    value={
                      stateOptions.find((o) => o.value === field.value) || null
                    }
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Search State"
                    label="State *"
                    error={errors.state?.message}
                    onChange={(selected: any) => {
                      field.onChange(selected?.value || "");
                      setSelectedState(selected?.value || "");
                    }}
                  />
                )}
              />
            </div>

            {/* District */}
            <div>
              <Controller
                name="district"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={districtOptions}
                    value={
                      districtOptions.find((o) => o.value === field.value) ||
                      null
                    }
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Search District"
                    label="District *"
                    error={errors.district?.message}
                    onChange={(selected: any) =>
                      field.onChange(selected?.value || "")
                    }
                  />
                )}
              />
            </div>

            {/* Taluka */}
            <div>
              <Controller
                name="taluka"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={districtOptions}
                    value={
                      districtOptions.find((o) => o.value === field.value) ||
                      null
                    }
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Search Taluka"
                    label="Taluka"
                    error={errors.taluka?.message}
                    onChange={(selected: any) =>
                      field.onChange(selected?.value || "")
                    }
                  />
                )}
              />
            </div>

            {/* Village */}
            <div>
              <Controller
                name="village"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={districtOptions}
                    value={
                      districtOptions.find((o) => o.value === field.value) ||
                      null
                    }
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Search Village"
                    label="Village"
                    error={errors.village?.message}
                    onChange={(selected: any) =>
                      field.onChange(selected?.value || "")
                    }
                  />
                )}
              />
            </div>

            <Input
              {...register("pincode")}
              label="Pincode"
              type="text"
              placeholder="Enter pincode"
              error={errors?.pincode?.message}
            />
          </div>

          <div className="mt-4">
            <Input
              {...register("landmark")}
              label="Landmark"
              placeholder="Enter landmark"
              error={errors?.landmark?.message}
            />
          </div>
        </div>

        {/* ─── Google Map Location ─────────────────────────────────── */}
        <div className="border-b border-gray-500 pb-8">
          <h3 className="mb-2 text-lg font-semibold">Google Map Location</h3>
          <p className="mb-4 text-sm text-gray-500">
            Click on the map or drag the pin to exact location
          </p>

          <div className="overflow-hidden rounded-lg border border-gray-700">
            <MapContainer
              center={position}
              zoom={11}
              style={{ height: "400px", width: "100%" }}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <LocationMarker position={position} setPosition={setPosition} />
            </MapContainer>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-between space-x-3">
        <Button
          type="button"
          className="min-w-28"
          onClick={handlePrevious}
        >
          Previous
        </Button>
        {/* <Button type="button" className="min-w-28" onClick={() => navigate(-1)}>
          Cancel
        </Button> */}
        <Button type="submit" className="min-w-28" color="primary">
          {editFlag ? "Update & Next" : "Save & Next"}
        </Button>
      </div>
    </form>
  );
}

export default PriceLocation;