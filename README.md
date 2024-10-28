<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Meal Planner App README</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: auto;
      padding: 20px;
    }
    h1, h2, h3 {
      color: #2a7ae2;
    }
    code {
      background: #f4f4f4;
      padding: 2px 4px;
      border-radius: 4px;
    }
    pre {
      background: #f4f4f4;
      padding: 10px;
      overflow: auto;
      border-left: 3px solid #2a7ae2;
      border-radius: 4px;
    }
    ul {
      margin: 10px 0;
      padding-left: 20px;
    }
  </style>
</head>
<body>

  <h1>Meal Planner App</h1>
  <p>A simple meal planning app built with React and Firebase to help organize weekly meals, track ingredients, and generate a shopping list.</p>

  <h2>Features</h2>
  <ul>
    <li><strong>Add/Edit Meals</strong>: Create new meals and edit existing ones.</li>
    <li><strong>Ingredient Management</strong>: Add or remove ingredients for each meal.</li>
    <li><strong>Weekly Meal Plan</strong>: Assign meals to specific days and indicate "no meal" if necessary.</li>
    <li><strong>Shopping List</strong>: Automatically generate a combined shopping list based on the week's planned meals.</li>
  </ul>

  <h2>Technologies Used</h2>
  <ul>
    <li><strong>React</strong>: For the user interface and component-based structure.</li>
    <li><strong>Firebase Firestore</strong>: For cloud-based storage of meals, ingredients, and meal plans.</li>
  </ul>

  <h2>Getting Started</h2>

  <h3>Prerequisites</h3>
  <ul>
    <li>Node.js and npm installed on your machine.</li>
    <li>A Firebase project set up with Firestore enabled.</li>
  </ul>

  <h3>Installation</h3>
  <pre><code>git clone https://github.com/yourusername/meal-planner-app.git
cd meal-planner-app
npm install</code></pre>

  <h3>Firebase Setup</h3>
  <ol>
    <li>Create a Firebase project at <a href="https://console.firebase.google.com/">Firebase Console</a>.</li>
    <li>Enable Firestore in the Firebase Console.</li>
    <li>Add a <code>firebase.js</code> file in the <code>src</code> folder with your Firebase project details:</li>
  </ol>
  <pre><code>import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);</code></pre>

  <h3>Running the App</h3>
  <ol>
    <li>Start the app in development mode:</li>
  </ol>
  <pre><code>npm start</code></pre>
  <p>Then open your browser and navigate to <a href="http://localhost:3000">http://localhost:3000</a>.</p>

  <h2>Usage</h2>
  <p>Navigate to the <strong>Meals Page</strong> to add new meals, edit meal names, and manage ingredients. Use the <strong>Shopping List</strong> page to generate a shopping list for the week based on planned meals and general ingredients.</p>

  <h2>License</h2>
  <p>This project is licensed under the MIT License.</p>

</body>
</html>
