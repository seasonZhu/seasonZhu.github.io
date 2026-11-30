import { getTagList } from "../../utils/content-utils";

export async function GET() {
	const tags = await getTagList();
	return Response.json({
		tags: tags.sort((a, b) => b.count - a.count).map(({ name }) => name),
	});
}
