import { checkDatabaseConnection } from "./db/health.js";
import app from "./app.js";

const PORT = process.env.PORT || 3001;

checkDatabaseConnection()
  .then((result) => {
    console.log("Database connected:", result);
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
  });

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});

