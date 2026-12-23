import { useEffect, useState } from "react";
import { BookOpen, ExternalLink, FileText, Search } from "lucide-react";
import PageHeading from "../components/layout/PageHeading";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import Select from "../components/ui/Select";
import Button from "../components/ui/Button";
import { useDebounce } from "../hooks/useDebounce";
import {
  RESOURCE_CATEGORIES,
  fetchResourceBlob,
  getResources,
} from "../api/resource";
import { formatLongDate } from "../utils/format";
import guidesHeroImg from "../assets/images/guides-hero.jpg";

export default function Guides() {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState(null);
  const [error, setError] = useState("");
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    let ignore = false;
    getResources({ category, search: debouncedSearch })
      .then((data) => {
        if (ignore) return;
        setResources(data);
        setError("");
      })
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [category, debouncedSearch]);

  async function handleOpenPdf(resource) {
    setOpeningId(resource.id);
    setError("");
    try {
      const blob = await fetchResourceBlob(resource.id);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      // allow the new tab time to read the blob before releasing memory
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      setError(err.message);
    } finally {
      setOpeningId(null);
    }
  }

  return (
    <>
      <PageHeading
        title="Financial Guides"
        subtitle="Practical budgeting sheets, checklists, and student money guides."
      />

      {/* editorial banner image */}
      <div className="mb-6 grid overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_2px_10px_rgba(22,37,29,0.05)] md:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <span className="w-fit rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
            Student Library
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight">
            Simple guides for smarter habits
          </h2>
          <p className="mt-2 max-w-lg text-[15px] leading-6 text-muted">
            Browse downloadable PDF worksheets curated by the SpendWise team to
            plan budgets, track bills, and build savings faster.
          </p>
        </div>
        <div className="relative min-h-44 overflow-hidden md:min-h-full">
          <img
            src={guidesHeroImg}
            alt="Stack of forest-green and cream budgeting guidebooks with reading glasses"
            className="h-full w-full object-cover object-right"
          />
        </div>
      </div>

      <div className="mb-4"><Alert>{error}</Alert></div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            aria-label="Search guides"
            placeholder="Search guides..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-h-11 w-full rounded-lg border border-line bg-white pr-4 pl-11 text-[15px] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          />
        </div>
        <div className="sm:w-52">
          <Select
            aria-label="Category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All Categories</option>
            {RESOURCE_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <p className="text-muted">Loading guides...</p>
      ) : resources.length === 0 ? (
        <Card className="py-14 text-center">
          <BookOpen size={32} className="mx-auto text-brand-500" aria-hidden="true" />
          <h2 className="mt-3 text-xl font-bold">No guides found</h2>
          <p className="mt-1 text-muted">
            {search || category
              ? "Try a different search word or category."
              : "Check back soon for new PDF guides."}
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {resources.map((item) => (
            <Card key={item.id} className="flex flex-col border border-line/70 !p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-md bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-700">
                  {item.category}
                </span>
                <span className="text-xs text-muted">
                  {formatLongDate(item.created_at)}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold leading-snug">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted">
                {item.summary}
              </p>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                {item.has_file ? (
                  <>
                    <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted">
                      <FileText size={15} className="shrink-0 text-brand-600" aria-hidden="true" />
                      <span className="truncate">{item.file_name || "Guide.pdf"}</span>
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={openingId === item.id}
                      onClick={() => handleOpenPdf(item)}
                      className="shrink-0"
                    >
                      {openingId === item.id ? "Opening..." : "Open PDF"}
                      <ExternalLink size={14} aria-hidden="true" />
                    </Button>
                  </>
                ) : (
                  <span className="text-xs text-muted">
                    PDF worksheet coming soon
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
