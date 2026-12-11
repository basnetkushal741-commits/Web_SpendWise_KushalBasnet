// Temporary in-memory data. It resets every time the server restarts.
export const expenses = [
  { id: 1, title: "Lunch", amount: 0, category: "Food" },
  { id: 2, title: "Bus fare", amount: 0, category: "Transport" },
  { id: 3, title: "Internet bill", amount: 0, category: "Bills" },
  { id: 4, title: "Notebook", amount: 0, category: "Education" },
];

let nextId = 5;

export function generateId() {
  return nextId++;
}