import catalog from "../../public/admin/categories.json";

const names = new Map((catalog.categories ?? []).map(({ id, name }) => [id, name]));

export function getCategoryName(id: string): string {
	return names.get(id) ?? id;
}
