import { LIST_PAGE_SIZE } from "@/constants/pagination";
import { DUMMY_AVATAR_IMAGE, DUMMY_COURSE_IMAGE, resolveCourseThumbnailUrl, resolveImageUrl } from "@/constants/images";
import { request } from "@/lib/api";
import { Course } from "@/types/models";

type RandomUser = {
  id?: string;
  _id?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  image?: string;
};

type RandomProduct = {
  id?: string;
  _id?: string;
  title?: string;
  description?: string;
  thumbnail?: string;
  images?: string[];
  price?: number;
  rating?: number;
};

const getId = (value: { id?: string; _id?: string }, fallback: string): string => String(value._id ?? value.id ?? fallback);
const toText = (value: unknown, fallback: string): string => {
  if (typeof value === "string") {
    return value.trim() || fallback;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (value && typeof value === "object") {
    const namedValue = value as { title?: unknown; first?: unknown; last?: unknown; name?: unknown };
    const parts = [namedValue.title, namedValue.first, namedValue.last]
      .filter((part) => typeof part === "string" && part.trim().length > 0)
      .map((part) => String(part).trim());

    if (parts.length > 0) {
      return parts.join(" ");
    }

    if (typeof namedValue.name === "string" && namedValue.name.trim()) {
      return namedValue.name.trim();
    }
  }

  return fallback;
};

export const fetchCoursesPage = async (page: number): Promise<Course[]> => {
  const safePage = Math.max(1, Math.floor(page));
  const [users, products] = await Promise.all([
    request<any>(`/api/v1/public/randomusers?page=${safePage}&limit=${LIST_PAGE_SIZE}`),
    request<any>(`/api/v1/public/randomproducts?page=${safePage}&limit=${LIST_PAGE_SIZE}`)
  ]);

  const instructors: RandomUser[] = users?.data ?? users?.users ?? users ?? [];
  const courses: RandomProduct[] = products?.data ?? products?.products ?? products ?? [];

  return courses.map((course, index) => {
    const instructor = instructors[index % Math.max(1, instructors.length)] ?? {};
    const inferredName = `${toText(instructor.firstName, "").trim()} ${toText(instructor.lastName, "").trim()}`.trim();
    const instructorName = toText(instructor.name, inferredName || "Instructor");
    return {
      id: getId(course, `course-${index}`),
      title: toText(course.title, `Course ${index + 1}`),
      description: toText(course.description, "Learn practical concepts with this curated module."),
      thumbnail: resolveCourseThumbnailUrl(course.thumbnail ?? course.images?.[0], DUMMY_COURSE_IMAGE),
      instructorName,
      instructorAvatar: resolveImageUrl(instructor.avatar ?? instructor.image, DUMMY_AVATAR_IMAGE),
      price: course.price,
      rating: course.rating
    };
  });
};

export const fetchCourses = async (): Promise<Course[]> => fetchCoursesPage(1);
