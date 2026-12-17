import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { toast } from "sonner";
import {
  ArrowUpTrayIcon,
  ArrowDownTrayIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import apiHelper from "@/utils/apiHelper";
import { Button } from "@/components/ui";
// ---------------- Dropdown config ----------------
const COND = ["excellent", "good", "average", "needs_repair", "not_available"];

const ENUM_DROPDOWNS: Record<string, string[]> = {
  "Seller Type": ["farmer", "dealer", "individual"],
  "Owner Type": ["first_owner", "second_owner", "third_owner"],
  Usage: ["farming", "commercial", "rent"],
  "Power Source": ["tractor_pto", "electric", "diesel", "petrol", "manual", "hydraulic", "solar"],
  "Overall Condition": ["excellent", "very_good", "good", "average", "needs_repair"],
  "Working Condition": ["fully_working", "partially_working", "not_working", "needs_repair"],
  "Oil Leakage": ["yes", "no"],
  "Flood Damage": ["yes", "no"],
  "Major Repair": ["never", "minor", "major"],
  "Accident Damage": ["never", "minor", "major"],
  "Gearbox Repaired": ["yes", "no"],
  "Belt Chain Changed": ["yes", "no"],
  "Bearing Changed": ["yes", "no"],
  Negotiable: ["yes", "no"],
  "Exchange Available": ["yes", "no"],
  "Finance Available": ["yes", "no"],
  "Blades Condition": COND,
  "Belts Condition": COND,
  "Bearings Condition": COND,
  "Chains Condition": COND,
  "Gears Condition": COND,
  "Rollers Condition": COND,
  "Nozzles Condition": COND,
};

const YES_NO_HEADERS = [
  "Ownership Proof Available", "Upcoming", "Red", "Blue", "Green", "Orange",
  "Black", "White", "Custom Color", "Attachment Rotavator", "Attachment Cultivator",
  "Attachment Trailer", "Attachment Trolley", "Attachment MB Plough",
  "Attachment Seed Drill", "Attachment Sprayer", "Attachment Dozer",
  "Attachment Loader", "Attachment Other", "TCS Applicable", "EMI Available",
];

const MAX_ROWS = 1000;

type MasterRow = { category: string; brand: string; model: string; variant: string };

const uniqSorted = (arr: string[]) =>
  Array.from(new Set(arr)).sort((a, b) => a.localeCompare(b));

const addDropdowns = (
  wb: ExcelJS.Workbook,
  ws: ExcelJS.Worksheet,
  master: MasterRow[],
) => {
  const colOf = (h: string) => ws.getColumn(TEMPLATE_HEADERS.indexOf(h) + 1).letter;

  const setList = (header: string, formula: string) => {
    if (TEMPLATE_HEADERS.indexOf(header) < 0) return;
    const L = colOf(header);
    for (let r = 2; r <= MAX_ROWS; r++) {
      ws.getCell(`${L}${r}`).dataValidation = {
        type: "list",
        allowBlank: true,
        formulae: [formula.replace(/\{r\}/g, String(r))],
        showErrorMessage: true,
        errorTitle: "Invalid value",
        error: "Dropdown se value select karo",
      };
    }
  };

  // ---- Fixed dropdowns ----
  Object.entries(ENUM_DROPDOWNS).forEach(([h, opts]) =>
    setList(h, `"${opts.join(",")}"`),
  );
  YES_NO_HEADERS.forEach((h) => setList(h, `"Yes,No"`));

  // ---- Master dependent dropdowns ----
  if (!master.length) return;

  const lists = wb.addWorksheet("Lists", { state: "veryHidden" });

  const cats = uniqSorted(master.map((m) => m.category));
  const brandPairs = uniqSorted(master.map((m) => `${m.category}|${m.brand}`));
  const modelPairs = uniqSorted(
    master.map((m) => `${m.category}|${m.brand}|${m.model}`),
  );
  const variantPairs = uniqSorted(
    master
      .filter((m) => m.variant)
      .map((m) => `${m.category}|${m.brand}|${m.model}|${m.variant}`),
  );

  // A: category
  cats.forEach((c, i) => (lists.getCell(`A${i + 1}`).value = c));

  // C: category, D: brand  (category ke hisaab se sorted => same category ke brands saath-saath)
  brandPairs.forEach((k, i) => {
    const [c, b] = k.split("|");
    lists.getCell(`C${i + 1}`).value = `${c}`;
    lists.getCell(`D${i + 1}`).value = b;
  });

  // E: category|brand, F: model
  modelPairs.forEach((k, i) => {
    const [c, b, m] = k.split("|");
    lists.getCell(`E${i + 1}`).value = `${c}|${b}`;
    lists.getCell(`F${i + 1}`).value = m;
  });

  // G: category|brand|model, H: variant
  variantPairs.forEach((k, i) => {
    const [c, b, m, v] = k.split("|");
    lists.getCell(`G${i + 1}`).value = `${c}|${b}|${m}`;
    lists.getCell(`H${i + 1}`).value = v;
  });

  const nC = cats.length;
  const nB = brandPairs.length;
  const nM = modelPairs.length;
  const nV = Math.max(variantPairs.length, 1);

  const cC = colOf("Category");
  const cB = colOf("Brand");
  const cM = colOf("Model");

  // Category
  setList("Category", `Lists!$A$1:$A$${nC}`);

  // Brand = selected category ke brands
  setList(
    "Brand",
    `OFFSET(Lists!$D$1,MATCH($${cC}{r},Lists!$C$1:$C$${nB},0)-1,0,COUNTIF(Lists!$C$1:$C$${nB},$${cC}{r}),1)`,
  );

  // Model = selected category|brand ke models
  setList(
    "Model",
    `OFFSET(Lists!$F$1,MATCH($${cC}{r}&"|"&$${cB}{r},Lists!$E$1:$E$${nM},0)-1,0,COUNTIF(Lists!$E$1:$E$${nM},$${cC}{r}&"|"&$${cB}{r}),1)`,
  );

  // Variant = selected category|brand|model ke variants
  setList(
    "Variant",
    `OFFSET(Lists!$H$1,MATCH($${cC}{r}&"|"&$${cB}{r}&"|"&$${cM}{r},Lists!$G$1:$G$${nV},0)-1,0,COUNTIF(Lists!$G$1:$G$${nV},$${cC}{r}&"|"&$${cB}{r}&"|"&$${cM}{r}),1)`,
  );
};
const TEMPLATE_HEADERS: string[] = [
  // Master (naam master data se exactly match hona chahiye)
  "Category", "Brand", "Model", "Variant",

  // Step 1: Basic
  "Implement Type", "Display Name", "Manufacturing Year", "Purchase Year",
  "Implement Condition", "Serial Number", "Product Code", "Color",
  "Highlight 1", "Highlight 2", "Highlight 3", "Highlight 4", "Highlight 5",
  "Country", "State", "District", "Taluka", "Village",
  "Seller Type", "Owner Type", "Ownership Proof Available", "Usage",

  // Step 2: Specifications
  "Power Source", "PTO Requirement", "Required Tractor HP",
  "Working Width", "Working Capacity", "Working Speed", "Working Depth", "Weight",
  "Length", "Width", "Height",
  "Production Capacity", "Fuel Consumption", "RPM", "Blades Tines Rotors",
  "Number of Rows", "Tank Capacity",
  "Threshing Capacity", "Crop Type", "Drum Size", "Fan Type", "Cleaning System",
  "Rotor RPM",
  "Spray Width", "Pump Type", "Nozzle Count", "Pressure",

  // Step 3: Condition
  "Overall Condition", "Main Machine Condition", "Drive System",
  "Belt Chain Condition", "Bearing Condition", "Gearbox Condition",
  "Oil Leakage", "Working Condition",
  "Wiring", "Motor Starter", "Battery", "Lights", "Control Panel Condition",

  // Step 4: Parts & Service
  "Blades Condition", "Belts Condition", "Bearings Condition", "Chains Condition",
  "Gears Condition", "Rollers Condition", "Nozzles Condition",
  "Attachment Rotavator", "Attachment Cultivator", "Attachment Trailer",
  "Attachment Trolley", "Attachment MB Plough", "Attachment Seed Drill",
  "Attachment Sprayer", "Attachment Dozer", "Attachment Loader",
  "Attachment Other", "Other Attachment Name",
  "Last Service Date", "Major Repair",
  "Gearbox Repaired", "Belt Chain Changed", "Bearing Changed",
  "Accident Damage", "Flood Damage",

  // Step 5: Price & Location
  "Expected Price", "Negotiable", "Exchange Available", "Finance Available",
  "Pincode", "Landmark", "Latitude", "Longitude",

  // Implement website variant fields
  "Implement Status", "SKU Code", "Launch Year", "Short Description",
  "Upcoming", "Variant Code",
  "Available States", "Available Districts", "Dealer Name", "Dealer Mobile",
  "Dealer Email", "Dealer GST No", "Dealer Address", "Stock Status",
  "SEO Title", "SEO URL", "Meta Description", "Keywords",
  "Red", "Blue", "Green", "Orange", "Black", "White",
  "Custom Color", "Custom Color Name", "Custom Color Code",
  "Ex-Showroom Price", "On-Road Price", "Currency", "GST (%)",
  "TCS Applicable", "TCS (%)", "EMI Available", "Down Payment",
  "Offer Price", "Full Address",
];

const SAMPLE_DATA: Record<string, any> = {
  Category: "Implements",
  Brand: "Shaktiman",
  Model: "Regular Rotavator",
  Variant: "RR 200",

  "Implement Type": "rotavator",
  "Display Name": "Shaktiman Regular Rotavator 200",
  "Manufacturing Year": "2026-01-01",
  "Purchase Year": "2026-02-01",
  "Implement Condition": "new",
  "Serial Number": "SN12345",
  "Product Code": "SM-RR200",
  Color: "Red",
  "Highlight 1": "Heavy duty blades",
  "Highlight 2": "Adjustable depth",
  Country: "IN",
  State: "GJ",
  District: "Junagadh",
  Taluka: "Junagadh",
  Village: "Junagadh",
  "Seller Type": "dealer", // farmer / dealer / individual
  "Owner Type": "first_owner", // first_owner / second_owner / third_owner
  "Ownership Proof Available": "Yes",
  Usage: "farming", // farming / commercial / rent

  "Power Source": "tractor_pto", // tractor_pto / electric / diesel / petrol / manual / hydraulic / solar
  "PTO Requirement": "540 RPM",
  "Required Tractor HP": 50,
  "Working Width": "2",
  "Working Capacity": "1.5",
  "Working Speed": "3",
  "Working Depth": "15",
  Weight: 450,
  Length: 1.2,
  Width: 2.1,
  Height: 1,
  RPM: 540,
  "Blades Tines Rotors": 36,
  "Rotor RPM": 220,

  "Overall Condition": "excellent", // excellent / very_good / good / average / needs_repair
  "Main Machine Condition": "excellent",
  "Drive System": "good",
  "Belt Chain Condition": "good",
  "Bearing Condition": "excellent",
  "Gearbox Condition": "excellent",
  "Oil Leakage": "no", // yes / no
  "Working Condition": "fully_working", // fully_working / partially_working / not_working / needs_repair
  Wiring: "excellent",
  "Motor Starter": "excellent",
  Battery: "excellent",
  Lights: "excellent",
  "Control Panel Condition": "good",

  "Blades Condition": "excellent", // excellent / good / average / needs_repair / not_available
  "Belts Condition": "good",
  "Bearings Condition": "excellent",
  "Chains Condition": "good",
  "Gears Condition": "excellent",
  "Rollers Condition": "not_available",
  "Nozzles Condition": "not_available",
  "Attachment Rotavator": "No",
  "Attachment Cultivator": "No",
  "Attachment Trailer": "No",
  "Attachment Trolley": "No",
  "Attachment MB Plough": "No",
  "Attachment Seed Drill": "No",
  "Attachment Sprayer": "No",
  "Attachment Dozer": "No",
  "Attachment Loader": "No",
  "Attachment Other": "Yes",
  "Other Attachment Name": "Extra blade set",
  "Last Service Date": "2026-06-01",
  "Major Repair": "never", // never / minor / major
  "Gearbox Repaired": "no",
  "Belt Chain Changed": "no",
  "Bearing Changed": "no",
  "Accident Damage": "never", // never / minor / major
  "Flood Damage": "no",

  "Expected Price": 125000,
  Negotiable: "yes",
  "Exchange Available": "yes",
  "Finance Available": "yes",
  Pincode: "362001",
  Landmark: "Near bus stand",
  Latitude: 21.5222,
  Longitude: 70.4579,

  "Implement Status": "available",
  "SKU Code": "SM-RR200-26",
  "Launch Year": "2026",
  "Short Description": "Heavy duty rotavator for tractors 45-60 HP.",
  Upcoming: "No",
  "Variant Code": "RR200",
  "Available States": "Gujarat, Maharashtra",
  "Available Districts": "Rajkot, Junagadh",
  "Dealer Name": "Krushi Mall Dealer",
  "Dealer Mobile": "9876543210",
  "Dealer Email": "dealer@krushimall.com",
  "Dealer GST No": "24ABCDE1234F1Z5",
  "Dealer Address": "Station Road, Rajkot, Gujarat",
  "Stock Status": "In Stock",
  "SEO Title": "Shaktiman Regular Rotavator 200 Price and Features",
  "SEO URL": "shaktiman-regular-rotavator-200",
  "Meta Description": "Buy Shaktiman rotavator RR 200 for 45-60 HP tractors.",
  Keywords: "rotavator, shaktiman, RR 200",
  Red: "Yes", Blue: "No", Green: "No", Orange: "No", Black: "No", White: "No",
  "Custom Color": "Yes",
  "Custom Color Name": "Royal Blue",
  "Custom Color Code": "#1E40AF",
  "Ex-Showroom Price": 125000,
  "On-Road Price": 130000,
  Currency: "INR",
  "GST (%)": 12,
  "TCS Applicable": "No",
  "TCS (%)": 0,
  "EMI Available": "Yes",
  "Down Payment": 25000,
  "Offer Price": 120000,
  "Full Address": "Krushi Mall Showroom, Rajkot, Gujarat - 360001",
};

type Props = {
  open: boolean;
  onClose: () => void;
  onImported?: () => void;
};

export default function ImportImplementWebsiteVariantsModal({
  open,
  onClose,
  onImported,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  if (!open) return null;

  const reset = () => {
    setFileName("");
    setRows([]);
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClose = () => {
    reset();
    onClose();
  };

const downloadTemplate = async () => {
  try {
    // Master data (dependent dropdowns ke liye)
    let master: MasterRow[] = [];
    try {
      const res: any = await apiHelper.get("/equipmentVariant/import-master");
      const body = res?.data;
      master = body?.data ?? body ?? [];
      if (!Array.isArray(master)) master = [];
    } catch (e) {
      console.error("Master data load failed", e);
      toast.warning("Master data load nahi hua, dropdown ke bina template ban raha hai");
    }

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Implements");
    ws.columns = TEMPLATE_HEADERS.map((h) => ({ header: h, width: 22 }));
    ws.addRow(TEMPLATE_HEADERS.map((h) => SAMPLE_DATA[h] ?? ""));
    ws.getRow(1).font = { bold: true };
    ws.views = [{ state: "frozen", ySplit: 1 }];

    addDropdowns(wb, ws, master);

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "implement-website-variant-import-template.xlsx";
    a.click();
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error(e);
    toast.error("Template download failed");
  }
};

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
      toast.error("Please select an .xlsx, .xls or .csv file");
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet, { defval: "", raw: true });

      if (!json.length) {
        toast.error("No rows found in the file");
        return;
      }
      setFileName(file.name);
      setRows(json);
      setResult(null);
    } catch (err) {
      console.error(err);
      toast.error("Unable to read the file");
    }
  };

  const handleImport = async () => {
    if (!rows.length) return;
    try {
      setLoading(true);

      const CHUNK = 100;
      const total = {
        created: 0,
        failed: 0,
        errors: [] as any[],
        ignoredColumns: [] as string[],
      };

      for (let start = 0; start < rows.length; start += CHUNK) {
        const chunk = rows.slice(start, start + CHUNK);
        const res: any = await apiHelper.post("/equipmentVariant/import", {
          rows: chunk,
        });
        const body = res?.data;
        const data = body?.data ?? body;

        total.created += data.created || 0;
        total.failed += data.failed || 0;
        (data.errors || []).forEach((er: any) =>
          total.errors.push({ row: er.row + start, message: er.message }),
        );
        total.ignoredColumns = Array.from(
          new Set([...total.ignoredColumns, ...(data.ignoredColumns || [])]),
        );
      }

      setResult(total);

      if (total.created > 0) {
        toast.success(`${total.created} implement variants imported`);
        onImported?.();

        if (total.failed === 0) {
          handleClose();
        } else {
          toast.warning(`${total.failed} rows failed. Details modal me dekho.`);
        }
      } else {
        toast.error("No implement variants were imported");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Import failed");
    } finally {
      setLoading(false);
    }
  };

  const previewHeaders = rows[0] ? Object.keys(rows[0]).slice(0, 6) : [];

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 px-4">
      <div className="dark:bg-dark-800 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
        <div className="dark:border-dark-600 flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Import Implement Website Variants
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="size-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <button
            type="button"
            onClick={downloadTemplate}
            className="text-primary-600 flex cursor-pointer items-center gap-2 text-sm font-medium hover:underline"
          >
            <ArrowDownTrayIcon className="size-4" />
            Download sample template
          </button>

          <label className="dark:border-dark-500 hover:border-primary-500 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 px-4 py-8 text-center">
            <ArrowUpTrayIcon className="size-8 text-gray-400" />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {fileName
                ? `${fileName} (${rows.length} rows)`
                : "Select an Excel / CSV file"}
            </span>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFile}
              className="hidden"
            />
          </label>

          {rows.length > 0 && !result && (
            <div className="dark:border-dark-600 overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left text-xs">
                <thead className="dark:bg-dark-700 bg-gray-50">
                  <tr>
                    {previewHeaders.map((h) => (
                      <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 5).map((r, i) => (
                    <tr key={i} className="dark:border-dark-600 border-t border-gray-100">
                      {previewHeaders.map((h) => (
                        <td key={h} className="px-3 py-2 text-gray-600 dark:text-gray-300">
                          {String(r[h])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="px-3 py-2 text-xs text-gray-500">Preview: first 5 rows</p>
            </div>
          )}

          {result && (
            <div className="dark:bg-dark-700 space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm dark:border-transparent">
              <p className="font-semibold">
                {result.created} imported, {result.failed} failed
              </p>

              {result.ignoredColumns?.length > 0 && (
                <p className="text-amber-600">
                  These columns were skipped:{" "}
                  <span className="font-medium">{result.ignoredColumns.join(", ")}</span>
                </p>
              )}

              {result.errors?.length > 0 && (
                <ul className="max-h-40 list-disc space-y-1 overflow-auto pl-5 text-red-600">
                  {result.errors.map((er: any, i: number) => (
                    <li key={i}>Row {er.row}: {er.message}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="dark:border-dark-600 flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <Button variant="outlined" onClick={handleClose}>Close</Button>
          <Button
            color="primary"
            onClick={handleImport}
            disabled={!rows.length || loading || !!result}
          >
            {loading ? "Importing..." : "Import"}
          </Button>
        </div>
      </div>
    </div>
  );
}