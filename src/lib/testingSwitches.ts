/** Admin testing switches, stored in content/testing (everyone reads, only admins write). */
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebase } from "./firebase";
import { DEFAULT_TESTING, type Testing } from "./dayRules";

const ref = () => doc(getFirebase().db, "content", "testing");

/** Live switches. Until the first answer arrives, the testing defaults apply (everything open). */
export function watchTesting(cb: (t: Testing) => void): () => void {
  try {
    return onSnapshot(ref(), (snap) => {
      const d = snap.data() ?? {};
      cb({
        careerOpen: typeof d["careerOpen"] === "boolean" ? d["careerOpen"] : DEFAULT_TESTING.careerOpen,
        promptsOpen: typeof d["promptsOpen"] === "boolean" ? d["promptsOpen"] : DEFAULT_TESTING.promptsOpen,
      });
    }, () => cb(DEFAULT_TESTING));
  } catch { cb(DEFAULT_TESTING); return () => {}; }
}

/** Admin: change one switch. The other stays as it is. */
export async function setTestingSwitch(key: keyof Testing, on: boolean) {
  await setDoc(ref(), { [key]: on, updatedAt: serverTimestamp() }, { merge: true });
}
