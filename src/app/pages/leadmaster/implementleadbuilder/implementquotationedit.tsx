import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import apiHelper from "@/utils/apiHelper";
import {
  ArrowLeftIcon,
  CheckIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/components/ui";
import { Combobox } from "@/components/shared/form/Combobox";
import { toast } from "sonner";

type AnyRecord = Record<string, any>;

const unwrap = (response: any): AnyRecord[] => {
  const value =
    response?.data?.data ??
    response?.data?.items ??
    response?.data ??
    response;
  return Array.isArray(value) ? value : [];
};

const getId = (...values: any[]) => {
  const value = values.find(
    (item) => item !== undefined && item !== null && item !== "",
  );
  if (value && typeof value === "object") return value.id ?? value.value ?? "";
  return value ?? "";
};

const getName = (item: AnyRecord, ...keys: string[]) => {
  for (const key of keys) {
    if (
      item?.[key] !== undefined &&
      item?.[key] !== null &&
      item?.[key] !== ""
    ) {
      return String(item[key]);
    }
  }
  return "";
};

const getNested = (lead: AnyRecord, ...keys: string[]) => {
  for (const key of keys) {
    if (lead?.[key] !== undefined && lead?.[key] !== null) return lead[key];
  }
  return null;
};

const ImplementQuotationEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lead, setLead] = useState<AnyRecord | null>(null);

  const [categories, setCategories] = useState<AnyRecord[]>([]);
  const [brands, setBrands] = useState<AnyRecord[]>([]);
  const [models, setModels] = useState<AnyRecord[]>([]);
  const [variants, setVariants] = useState<AnyRecord[]>([]);
  const [colours, setColours] = useState<AnyRecord[]>([]);

  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");
  const [modelId, setModelId] = useState("");
  const [variantId, setVariantId] = useState("");
  const [colourId, setColourId] = useState("");

  useEffect(() => {
    const loadPage = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const [
          leadResponse,
          categoryResponse,
          brandResponse,
          modelResponse,
          variantResponse,
          colourResponse,
        ] = await Promise.all([
          apiHelper.get(`/implement-leads/${id}`),
          apiHelper.get("/implement-category"),
          apiHelper.get("/implement-brand"),
          apiHelper.get("/implement-model"),
          apiHelper.get("/implement-variant"),
          apiHelper.get("/implement-colour"),
        ]);

        const leadData =
          leadResponse.data?.data ??
          leadResponse.data?.lead ??
          leadResponse.data;

        setLead(leadData);
        setCategories(unwrap(categoryResponse));
        setBrands(unwrap(brandResponse));
        setModels(unwrap(modelResponse));
        setVariants(unwrap(variantResponse));
        setColours(unwrap(colourResponse));

        const savedCategory = getNested(
          leadData,
          "implementCategory",
          "category",
        );
        const savedBrand = getNested(leadData, "implementBrand", "brand");
        const savedModel = getNested(leadData, "implementModel", "model");
        const savedVariant = getNested(leadData, "implementVariant", "variant");
        const savedColour = getNested(leadData, "implementColour", "colour");

        setCategoryId(
          String(
            getId(leadData.implementCategoryId, leadData.categoryId, savedCategory),
          ),
        );
        setBrandId(
          String(getId(leadData.implementBrandId, leadData.brandId, savedBrand)),
        );
        setModelId(
          String(getId(leadData.implementModelId, leadData.modelId, savedModel)),
        );
        setVariantId(
          String(
            getId(leadData.implementVariantId, leadData.variantId, savedVariant),
          ),
        );
        setColourId(
          String(
            getId(leadData.implementColourId, leadData.colourId, savedColour),
          ),
        );
      } catch (error: any) {
        console.error("Failed to load implement quotation:", error);
        toast.error(
          error?.response?.data?.message ||
            "Failed to load implement quotation details",
        );
      } finally {
        setLoading(false);
      }
    };

    loadPage();
  }, [id]);

  const filteredBrands = useMemo(
    () =>
      brands.filter((item) => {
        const parentId = getId(
          item.implementCategoryId,
          item.categoryId,
          item.category,
        );
        return !categoryId || String(parentId) === String(categoryId);
      }),
    [brands, categoryId],
  );

  const filteredModels = useMemo(
    () =>
      models.filter((item) => {
        const parentId = getId(item.implementBrandId, item.brandId, item.brand);
        return !brandId || String(parentId) === String(brandId);
      }),
    [models, brandId],
  );

  const filteredVariants = useMemo(
    () =>
      variants.filter((item) => {
        const parentId = getId(item.implementModelId, item.modelId, item.model);
        return !modelId || String(parentId) === String(modelId);
      }),
    [variants, modelId],
  );

  const filteredColours = useMemo(
    () =>
      colours.filter((item) => {
        const parentId = getId(
          item.implementVariantId,
          item.variantId,
          item.implementModelVariantId,
          item.variant,
        );
        return !variantId || !parentId || String(parentId) === String(variantId);
      }),
    [colours, variantId],
  );

  const handleCategoryChange = (value: string) => {
    setCategoryId(value);
    setBrandId("");
    setModelId("");
    setVariantId("");
    setColourId("");
  };

  const handleBrandChange = (value: string) => {
    setBrandId(value);
    setModelId("");
    setVariantId("");
    setColourId("");
  };

  const handleModelChange = (value: string) => {
    setModelId(value);
    setVariantId("");
    setColourId("");
  };

  const handleVariantChange = (value: string) => {
    setVariantId(value);
    setColourId("");
  };

  const handleUpdate = async () => {
    if (!categoryId || !brandId || !modelId || !variantId || !colourId) {
      toast.error("Please select category, brand, model, variant and colour");
      return;
    }

    setSaving(true);
   try {
  await apiHelper.put(`/implement-leads/${id}/quotation`, {
    implementCategoryId: Number(categoryId),
    implementBrandId: Number(brandId),
    implementModelId: Number(modelId),
    implementVariantId: Number(variantId),
    implementColourId: Number(colourId),
  });
  toast.success("Quotation updated successfully!");
  navigate(-1);
} catch (error: any) {
  toast.error(
    error?.response?.data?.message || "Failed to update quotation",
  );
} finally {
  setSaving(false);
}
  };

  const labelClass =
    "mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400";
  const valueClass = "mt-1 text-sm font-semibold text-gray-900 dark:text-white";

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="border-primary-600 mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-t-transparent" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Loading implement quotation...
          </p>
        </div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400">
            Implement lead not found.
          </p>
          <Button className="mt-4" color="primary" onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  // ─── Combobox options ───────────────────────────────────────────────────
  const optionName = (item: AnyRecord, keys: string[]) =>
    getName(item, ...keys) || `#${item.id}`;

  const toOptions = (list: AnyRecord[], keys: string[]) =>
    list.map((item) => ({ id: item.id, name: optionName(item, keys) }));

  const findOpt = (opts: { id: any; name: string }[], val: string) =>
    opts.find((o) => String(o.id) === String(val)) || null;

  const categoryOpts = toOptions(categories, ["categoryName", "name"]);
  const brandOpts = toOptions(filteredBrands, ["brandName", "name"]);
  const modelOpts = toOptions(filteredModels, ["modelName", "name"]);
  const variantOpts = toOptions(filteredVariants, ["variantName", "name"]);
  const colourOpts = toOptions(filteredColours, [
    "colourName",
    "colorName",
    "name",
  ]);

  // ─── Customer info ──────────────────────────────────────────────────────
  const customer = lead.customer ?? lead.account ?? lead.party ?? {};
  const customerName =
    customer.accountName ??
    customer.name ??
    lead.customerName ??
    lead.partyName ??
    "-";
  const customerPhone =
    customer.mobile ??
    customer.mobileNumber ??
    lead.customerPhone ??
    lead.mobile ??
    lead.phone ??
    "-";
  const quotationDate = lead.quotationDate ?? lead.createdAt ?? lead.date;

  // ─── Pricing: variant me saved values, koi recalculation nahi ──────────
  const selectedVariant = variants.find(
    (item) => String(item.id) === String(variantId),
  );

  // Variant ka salesPrice me RTO pehle se included hai
  const totalSalesPrice = Number(
    selectedVariant?.salesPrice ?? lead.quotationGrandTotal ?? 0,
  );
  const rtoSelected =
    selectedVariant?.rtoTaxPercent !== null &&
    selectedVariant?.rtoTaxPercent !== undefined;
  const rtoCharge = rtoSelected ? Number(selectedVariant?.rtoCharge) || 0 : 0;
  // RTO se pehle ka sales price = saved total - saved RTO
  const salesPriceWithoutRto = totalSalesPrice - rtoCharge;

  const formatAmount = (amount: number) =>
    amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="min-h-screen bg-white p-4 transition-colors duration-200 sm:p-6 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="cursor-pointer rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Go back"
            >
              <ArrowLeftIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Edit Implement Quotation
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Quotation #{lead.quotationNo ?? lead.quotationNumber ?? lead.id}
              </p>
            </div>
          </div>
        </div>

        <section className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 md:grid-cols-3 dark:border-gray-700 dark:bg-gray-800">
          <div>
            <p className={labelClass}>Customer Name</p>
            <p className={valueClass}>{customerName}</p>
          </div>
          <div>
            <p className={labelClass}>Phone</p>
            <p className={valueClass}>{customerPhone}</p>
          </div>
          <div>
            <p className={labelClass}>Quotation Date</p>
            <p className={valueClass}>
              {quotationDate
                ? new Date(quotationDate).toLocaleDateString("en-IN")
                : "-"}
            </p>
          </div>
        </section>

        <section className="mb-6">
          <h2 className="mb-3 text-lg font-semibold text-gray-800 dark:text-white">
            <SparklesIcon className="text-primary-600 dark:text-primary-400 mr-2 mb-1 inline h-5 w-5" />
            Implement Details
          </h2>

          <div className="grid grid-cols-1 gap-4 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-gray-700 dark:bg-gray-800">
            <div>
              <label className={labelClass}>Category</label>
              <Combobox
                data={categoryOpts}
                displayField="name"
                searchFields={["name"]}
                value={findOpt(categoryOpts, categoryId)}
                onChange={(o: any) =>
                  handleCategoryChange(o ? String(o.id) : "")
                }
                placeholder="Select Category"
              />
            </div>

            <div>
              <label className={labelClass}>Brand</label>
              <Combobox
                data={brandOpts}
                displayField="name"
                searchFields={["name"]}
                value={findOpt(brandOpts, brandId)}
                onChange={(o: any) => handleBrandChange(o ? String(o.id) : "")}
                placeholder={categoryId ? "Select Brand" : "Select Category first"}
                disabled={!categoryId}
              />
            </div>

            <div>
              <label className={labelClass}>Model</label>
              <Combobox
                data={modelOpts}
                displayField="name"
                searchFields={["name"]}
                value={findOpt(modelOpts, modelId)}
                onChange={(o: any) => handleModelChange(o ? String(o.id) : "")}
                placeholder={brandId ? "Select Model" : "Select Brand first"}
                disabled={!brandId}
              />
            </div>

            <div>
              <label className={labelClass}>Variant</label>
              <Combobox
                data={variantOpts}
                displayField="name"
                searchFields={["name"]}
                value={findOpt(variantOpts, variantId)}
                onChange={(o: any) =>
                  handleVariantChange(o ? String(o.id) : "")
                }
                placeholder={modelId ? "Select Variant" : "Select Model first"}
                disabled={!modelId}
              />
            </div>

            <div>
              <label className={labelClass}>Colour</label>
              <Combobox
                data={colourOpts}
                displayField="name"
                searchFields={["name"]}
                value={findOpt(colourOpts, colourId)}
                onChange={(o: any) => setColourId(o ? String(o.id) : "")}
                placeholder={variantId ? "Select Colour" : "Select Variant first"}
                disabled={!variantId}
              />
            </div>
          </div>
        </section>

        <section className="mb-6 w-full rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:max-w-md dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-sm font-semibold text-gray-700 dark:text-gray-200">
            Quotation Summary
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
              <span>Sales Price (without RTO)</span>
              <span>₹{formatAmount(salesPriceWithoutRto)}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
              <span>
                RTO Charge
                {rtoSelected ? ` (${selectedVariant?.rtoTaxPercent}%)` : ""}
              </span>
              <span>{rtoSelected ? `₹${formatAmount(rtoCharge)}` : "-"}</span>
            </div>
            <div className="border-t border-gray-200 pt-3 dark:border-gray-700">
              <div className="flex items-center justify-between rounded-lg bg-blue-600/10 p-3 dark:bg-blue-500/20">
                <span className="font-bold text-gray-900 dark:text-white">
                  Total Sales Price
                </span>
                <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  ₹{formatAmount(totalSalesPrice)}
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="flex justify-end gap-3">
          <Button color="success" onClick={() => navigate(-1)} disabled={saving}>
            Cancel
          </Button>
          <Button color="primary" onClick={handleUpdate} disabled={saving}>
            <CheckIcon className="mr-1.5 h-4 w-4" />
            {saving ? "Updating..." : "Update Quotation"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ImplementQuotationEdit;