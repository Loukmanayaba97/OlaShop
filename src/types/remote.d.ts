// MediaPipe est chargé à la demande depuis un CDN (gratuit, sans clé API).
// La déclaration évite de le mettre en dépendance npm.
declare module 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm' {
  const vision: any;
  export = vision;
}
