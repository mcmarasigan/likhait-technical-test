import React, { useState, useEffect } from "react"; 
import { createCategory, fetchCategories } from "../services/api"; 
import { ExpenseFormData } from "../types";
import { TextField, SelectBox, Button } from "../vibes";
import { useExpenseForm } from "../hooks/useExpenseForm";

interface ExpenseFormProps {
  initialData?: Partial<ExpenseFormData>;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

export function ExpenseForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = "Add Expense",
}: ExpenseFormProps) {
  const { formData, errors, isSubmitting, handleChange, handleSubmit } =
    useExpenseForm({
      initialData,
      onSubmit,
    });

  // --- FEATURE-001: Category Management States ---
  const [dbCategories, setDbCategories] = useState<{ id: number; name: string }[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  // Function to refresh categories from the database
  const refreshCategories = async () => {
    try {
      const data = await fetchCategories();
      setDbCategories(data);
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  };

  // Load categories on component mount
  useEffect(() => {
    refreshCategories();
  }, []);

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      setIsAddingCategory(true);
      await createCategory(newCategoryName); 
      setNewCategoryName("");
      alert("Category added successfully!"); 
      // Refresh the category list to include the new category
      await refreshCategories(); 
    } catch (err) {
      alert("Failed to add category. It might already exist.");
    } finally {
      setIsAddingCategory(false);
    }
  };

  const formStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: "flex",
    gap: "0.5rem",
    marginTop: "0.5rem",
  };

  //  Map database categories to SelectBox options
  const categoryOptions = dbCategories.map((cat) => ({
    value: cat.name,
    label: cat.name,
  }));

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <TextField
        label="Amount"
        type="number"
        step="0.01"
        placeholder="0.00"
        value={formData.amount}
        onChange={(e) => handleChange("amount", e.target.value)}
        error={errors.amount}
        fullWidth
        required
      />

      <TextField
        label="Description"
        type="text"
        placeholder="Enter description"
        value={formData.description}
        onChange={(e) => handleChange("description", e.target.value)}
        error={errors.description}
        fullWidth
        required
      />

      <SelectBox
        label="Category"
        options={categoryOptions}
        value={formData.category}
        onChange={(e) => handleChange("category", e.target.value)}
        error={errors.category}
        fullWidth
        required
      />

      {/* FEATURE-001: UI for adding new category */}
      <div style={{ display: "flex", gap: "0.5rem", marginTop: "-0.5rem", marginBottom: "0.5rem" }}>
        <TextField
          placeholder="New category name"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          fullWidth
        />
        <Button 
          type="button" 
          variant="secondary" 
          onClick={handleAddCategory}
          disabled={isAddingCategory || !newCategoryName}
        >
          {isAddingCategory ? "..." : "Add"}
        </Button>
      </div>

      <TextField
        label="Date"
        type="date"
        value={formData.date}
        onChange={(e) => handleChange("date", e.target.value)}
        error={errors.date}
        fullWidth
        required
      />

      <div style={buttonGroupStyle}>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          fullWidth
        >
          {isSubmitting ? "Submitting..." : submitLabel}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}