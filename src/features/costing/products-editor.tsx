import { ImageOff, Plus, Save, CheckCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading, Panel } from "./shell";
import { mediaUrl, productSections, productValues, type TechPackAnalysis } from "./techpack-api";

export function ProductsEditor({
  analysis,
  selected,
  canEdit,
  onSelect,
  onChange,
  onAdd,
  onSave,
  onContinue,
  onRemove,
  finalStep = false,
}: {
  analysis: TechPackAnalysis;
  selected: string;
  canEdit: boolean;
  onSelect: (id: string) => void;
  onChange: (a: TechPackAnalysis) => void;
  onAdd: () => void;
  onSave: (id?: string) => void;
  onContinue: () => void;
  onRemove: (id: string) => void;
  finalStep?: boolean;
}) {
  const products = analysis.response.product_identifications;
  const current = products.find((p) => p.product_id === selected) ?? products[0];
  const values = current ? productValues(current, analysis.productEdits[current.product_id]) : {};
  const images = (current?.product_images ?? []).filter((i) => i.url);
  return (
    <div className="products-workspace">
      <Heading title="Product Data" description={`${products.length} garment types`}>
        <Button variant="outline" size="sm" disabled={!canEdit} onClick={onAdd}>
          <Plus />
          Add product
        </Button>
        <Button variant="outline" size="sm" disabled={!canEdit} onClick={() => onSave()}>
          <Save />
          Save
        </Button>
        <Button size="sm" disabled={!canEdit || !products.length} onClick={onContinue}>
          <CheckCheck />
          {finalStep ? "Save & Finish" : "Save & Continue"}
        </Button>
      </Heading>
      <div className="products-grid grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] gap-4 items-start">
        <Panel
          title="Product list"
          subtitle={`${products.length} garment types`}
          className="products-list"
        >
          <div className="panel-body products-list-body space-y-2">
            {products.map((p, index) => {
              const v = productValues(p, analysis.productEdits[p.product_id]);
              const image = p.product_images?.find((i) => i.url);
              return (
                <Button
                  key={p.product_id}
                  variant={current?.product_id === p.product_id ? "secondary" : "ghost"}
                  className="w-full h-auto justify-start whitespace-normal text-left py-3"
                  onClick={() => onSelect(p.product_id)}
                >
                  {image ? (
                    <img
                      src={mediaUrl(image.url)}
                      alt=""
                      className="w-12 h-12 shrink-0 object-contain bg-muted rounded-md"
                    />
                  ) : (
                    <ImageOff className="shrink-0 text-muted-foreground" />
                  )}
                  <span className="min-w-0 break-words">
                    <span className="block">{v["product_name"] || `Product ${index + 1}`}</span>
                    <span className="block text-xs text-muted-foreground">
                      {v["category"]}
                      {v["quantity_in_pack"] ? ` · Qty ${v["quantity_in_pack"]}` : ""}
                    </span>
                  </span>
                </Button>
              );
            })}
            {!products.length && <div className="empty-state">No products identified.</div>}
          </div>
        </Panel>
        {current && (
          <Panel
            className="products-detail"
            title={values["product_name"] || "Product Data"}
            action={
              <Button
                variant="ghost"
                size="icon"
                title="Remove product"
                aria-label="Remove product"
                disabled={!canEdit}
                onClick={() => onRemove(current.product_id)}
              >
                <Trash2 />
              </Button>
            }
          >
            <div className="panel-body products-detail-body">
              {images.length ? (
                <div className="flex flex-wrap gap-3 mb-5">
                  {images.map((image, index) => (
                    <figure key={image.image_id ?? index} className="w-40">
                      <img
                        src={mediaUrl(image.url)}
                        alt={image.description ?? values["product_name"] ?? "Product image"}
                        className="w-40 h-32 object-contain bg-muted rounded-md border border-border"
                      />
                      {(image.source_label || image.page_number) && (
                        <figcaption className="text-xs text-muted-foreground mt-1">
                          {image.source_label}
                          {image.page_number ? ` · Page ${image.page_number}` : ""}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-5">
                  <ImageOff size={18} />
                  No extracted image
                </div>
              )}
              {productSections.map((section) => (
                <section key={section.title} className="mb-5">
                  <h4 className="text-xs font-semibold mb-3">{section.title}</h4>
                  <div className="form-grid grid-cols-1 sm:grid-cols-2">
                    {section.fields.map((field) => (
                      <label
                        key={field.key}
                        className={`field ${field.wide ? "sm:col-span-2" : ""}`}
                      >
                        {field.label}
                        <input
                          disabled={!canEdit}
                          value={values[field.key] ?? ""}
                          onChange={(e) =>
                            onChange({
                              ...analysis,
                              productEdits: {
                                ...analysis.productEdits,
                                [current.product_id]: {
                                  ...analysis.productEdits[current.product_id],
                                  [field.key]: e.target.value,
                                },
                              },
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>
                </section>
              ))}
              <Button
                variant="outline"
                size="sm"
                disabled={!canEdit}
                onClick={() => onSave(current.product_id)}
              >
                <Save />
                Save product
              </Button>
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
