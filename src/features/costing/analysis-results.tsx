import { useState } from "react";
import { ArrowLeft, Check, ImageOff, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "./shell";
import {
  mediaUrl,
  packFields,
  productSections,
  productValues,
  type TechPackAnalysis,
} from "./techpack-api";

export function AnalysisResults({
  analysis,
  canEdit,
  onSave,
}: {
  analysis: TechPackAnalysis;
  canEdit: boolean;
  onSave: (a: TechPackAnalysis, proceed: boolean) => void;
}) {
  const { response } = analysis;
  const pack = response.pack_configuration;
  const products = response.product_identifications;
  const [packEdits, setPackEdits] = useState(analysis.packEdits);
  const [productEdits, setProductEdits] = useState(analysis.productEdits);
  const [selected, setSelected] = useState<string | null>(null);
  const current = products.find((p) => p.product_id === selected);
  const next = (): TechPackAnalysis => ({ response, packEdits, productEdits });

  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold mb-4">Pack configuration</h3>
      <div className="form-grid grid-cols-2">
        {packFields.map((fl) => (
          <label key={fl.key} className={`field ${fl.key === "description" ? "col-span-2" : ""}`}>
            {fl.label}
            {fl.key === "description" ? (
              <textarea
                disabled={!canEdit}
                value={packEdits[fl.key] ?? fl.get(pack)}
                onChange={(e) => setPackEdits({ ...packEdits, [fl.key]: e.target.value })}
              />
            ) : (
              <input
                disabled={!canEdit}
                value={packEdits[fl.key] ?? fl.get(pack)}
                onChange={(e) => setPackEdits({ ...packEdits, [fl.key]: e.target.value })}
              />
            )}
          </label>
        ))}
      </div>
      {!!pack.components?.length && (
        <p className="text-xs text-muted-foreground mt-3">
          Components:{" "}
          {pack.components
            .map(
              (c) => `${c.quantity ?? ""}× ${c.name ?? ""}${c.category ? ` (${c.category})` : ""}`,
            )
            .join(" · ")}
        </p>
      )}

      <div className="summary-line">
        <span>{products.length} products identified</span>
        {pack.review_status && (
          <Badge
            status={pack.review_status === "NEEDS_REVIEW" ? "Needs Review" : pack.review_status}
          />
        )}
      </div>

      {!current ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          {products.map((p) => {
            const img = p.product_images?.find((i) => i.url);
            const v = productValues(p, productEdits[p.product_id]);
            return (
              <button
                key={p.product_id}
                type="button"
                onClick={() => setSelected(p.product_id)}
                className="text-left border border-border rounded-md bg-card hover:border-primary transition-colors overflow-hidden"
              >
                <div className="aspect-[4/3] bg-muted flex items-center justify-center">
                  {img ? (
                    <img
                      src={mediaUrl(img.url)}
                      alt={img.description ?? v["product_name"] ?? "Product"}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <ImageOff size={20} className="text-muted-foreground" />
                  )}
                </div>
                <div className="p-3">
                  <div className="text-sm font-semibold truncate">
                    {v["product_name"] || p.product_id}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {v["category"]}
                    {v["quantity_in_pack"] ? ` · Qty ${v["quantity_in_pack"]}` : ""}
                  </div>
                  {productEdits[p.product_id] && (
                    <div className="text-[10px] text-primary mt-1">Edited</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <ProductDetail
          key={current.product_id}
          product={current}
          values={productValues(current, productEdits[current.product_id])}
          canEdit={canEdit}
          onBack={() => setSelected(null)}
          onChange={(k, val) =>
            setProductEdits({
              ...productEdits,
              [current.product_id]: { ...productEdits[current.product_id], [k]: val },
            })
          }
          others={products}
          onSelect={setSelected}
        />
      )}

      <div className="actions mt-6">
        <Button variant="outline" disabled={!canEdit} onClick={() => onSave(next(), false)}>
          <Save />
          Save
        </Button>
        <Button disabled={!canEdit} onClick={() => onSave(next(), true)}>
          <Check />
          Save & continue
        </Button>
      </div>
    </div>
  );
}

function ProductDetail({
  product,
  values,
  canEdit,
  onBack,
  onChange,
  others,
  onSelect,
}: {
  product: TechPackAnalysis["response"]["product_identifications"][number];
  values: Record<string, string>;
  canEdit: boolean;
  onBack: () => void;
  onChange: (key: string, value: string) => void;
  others: TechPackAnalysis["response"]["product_identifications"];
  onSelect: (id: string) => void;
}) {
  const images = (product.product_images ?? []).filter((i) => i.url);
  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft />
          All products
        </Button>
        <select
          aria-label="Select product"
          className="filter-select"
          value={product.product_id}
          onChange={(e) => onSelect(e.target.value)}
        >
          {others.map((o) => (
            <option key={o.product_id} value={o.product_id}>
              {o.product_name || o.product_id}
            </option>
          ))}
        </select>
      </div>
      {images.length > 0 && (
        <div className="flex gap-3 overflow-x-auto mb-5">
          {images.map((i) => (
            <figure key={i.image_id ?? i.url} className="shrink-0 w-40">
              <img
                src={mediaUrl(i.url)}
                alt={i.description ?? "Product image"}
                className="w-40 h-32 object-contain bg-muted rounded-md border border-border"
              />
              {i.source_label && (
                <figcaption className="text-[10px] text-muted-foreground mt-1">
                  {i.source_label}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}
      {productSections.map((s) => (
        <section key={s.title} className="mb-5">
          <h4 className="text-xs font-semibold mb-3">{s.title}</h4>
          <div className="form-grid grid-cols-2">
            {s.fields.map((fl) => (
              <label key={fl.key} className={`field ${fl.wide ? "col-span-2" : ""}`}>
                {fl.label}
                <input
                  disabled={!canEdit}
                  value={values[fl.key] ?? ""}
                  onChange={(e) => onChange(fl.key, e.target.value)}
                />
              </label>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
