import i18n from "@/i18n";

export interface Category {
  name?: string;
  description?: string;
  id?: number;
}

export interface CategoryForm {
  name: string;
  description: string;
}

export interface CategoryRequest {
  name: string;
  description?: string;
}

export const categoryFormDefaults: CategoryForm = {
  name: "",
  description: "",
};

export function mapCategoryFormToRequest(form: CategoryForm): CategoryRequest {
  return {
    name: form.name.trim(),
    description: form.description.trim() || undefined,
  };
}

export function validateCategoryForm(form: CategoryForm): string[] {
  const errors: string[] = [];

  if (!form.name.trim()) errors.push("Nome é obrigatório");

  return errors;
}

export function toCategoryKey(category: string): string {
  return category
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

/** Nome da categoria no idioma da tela; categorias fora da lista aparecem como vieram. */
export function getCategoryLabel(name: string | null | undefined): string {
  if (!name) return "-";
  return i18n.t(`transactions:categories.${toCategoryKey(name)}`, { defaultValue: name });
}

export enum CategoryList {
  "MORADIA",
  "TRANSPORTE",
  "ALIMENTACAO",
  "SAUDE",
  "EDUCACAO",
  "LAZER",
  "BENS_PESSOAIS",
  "INVESTIMENTO",
  "RENDA_VARIAVEL",
  "BENEFICIOS",
  "SALARIO",
  "CONFORTO",
  "OUTROS",
}
