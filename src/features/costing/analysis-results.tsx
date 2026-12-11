import { Check, Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "./shell";
import { packFields, type TechPackAnalysis } from "./techpack-api";

export function AnalysisResults({
  analysis,
  canEdit,
  onChange,
  onSave,
  onProducts,
  onAdd,
  embedded = false,
}: {
  analysis: TechPackAnalysis;
  canEdit: boolean;
  onChange: (a: TechPackAnalysis) => void;
  onSave: (a: TechPackAnalysis, proceed: boolean) => void;
  onProducts: () => void;
  onAdd: () => void;
  embedded?: boolean;
}) {
  const pack = analysis.response.pack_configuration;
  return (
    <div className="mt-6">
      {!embedded && <h3 className="text-sm font-semibold mb-4">Pack configuration</h3>}
      <div className="form-grid grid-cols-2">
        {packFields.map((fl) => (
          <label key={fl.key} className={`field ${fl.key === "description" ? "col-span-2" : ""}`}>
            {fl.label}
            {fl.key === "description" ? (
              <textarea
                disabled={!canEdit}
                value={analysis.packEdits[fl.key] ?? fl.get(pack)}
                onChange={(e) =>
                  onChange({
                    ...analysis,
                    packEdits: { ...analysis.packEdits, [fl.key]: e.target.value },
                  })
                }
              />
            ) : (
              <input
                disabled={!canEdit}
                value={analysis.packEdits[fl.key] ?? fl.get(pack)}
                onChange={(e) =>
                  onChange({
                    ...analysis,
                    packEdits: { ...analysis.packEdits, [fl.key]: e.target.value },
                  })
                }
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
        <span>{analysis.response.product_identifications.length} products</span>
        {pack.review_status && (
          <Badge
            status={pack.review_status === "NEEDS_REVIEW" ? "Needs Review" : pack.review_status}
          />
        )}
      </div>
      {!embedded && (
        <div className="actions mt-4">
          <Button variant="outline" size="sm" onClick={onProducts}>
            Review products
          </Button>
          <Button variant="outline" size="sm" disabled={!canEdit} onClick={onAdd}>
            <Plus />
            Add product
          </Button>
        </div>
      )}
      <div className="actions mt-6">
        <Button size="sm" variant="outline" disabled={!canEdit} onClick={() => onSave(analysis, false)}>
          <Save />
          Save
        </Button>
        {!embedded && (
          <Button size="sm" disabled={!canEdit} onClick={() => onSave(analysis, true)}>
            <Check />
            Save & continue
          </Button>
        )}
      </div>
    </div>
  );
}
