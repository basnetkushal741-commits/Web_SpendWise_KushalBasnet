import { useCallback, useEffect, useState } from "react";
import { CategoriesContext } from "./CategoriesContext";
import { getCategories } from "../api/category";
import { useAuth } from "../hooks/useAuth";

// loads the category list once for the whole app area
export default function CategoriesProvider({ children }) {
  const { user } = useAuth();
  const signedIn = Boolean(user);
  const [categories, setCategories] = useState([]);

  const reload = useCallback(async () => {
    try {
      setCategories(await getCategories());
    } catch {
      // the pages show their own errors
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (signedIn) reload();
  }, [reload, signedIn]);

  const colorOf = (name) =>
    categories.find((category) => category.name === name)?.color ?? "#94A3B8";

  return (
    <CategoriesContext.Provider value={{ categories, reload, colorOf }}>
      {children}
    </CategoriesContext.Provider>
  );
}