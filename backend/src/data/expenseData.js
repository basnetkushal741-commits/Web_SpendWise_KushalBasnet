// Temporary in-memory data. It resets every time the server restarts.
export const expenses = [
  { id: 1, title: "Lunch", amount: 250, category: "Food" },
  { id: 2, title: "Bus fare", amount: 50, category: "Transport" },
  { id: 3, title: "Internet bill", amount: 1200, category: "Bills" },
  { id: 4, title: "Notebook", amount: 150, category: "Education" },
];

let nextId = 5;

export function generateId() {
  return nextId++;
}
