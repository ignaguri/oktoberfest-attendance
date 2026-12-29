import AccountForm from "./AccountForm";
import { GameConnections } from "./GameConnections";
import { WrappedArchive } from "./WrappedArchive";

export default function ProfilePage() {
  return (
    <>
      <AccountForm />
      <WrappedArchive />
      <GameConnections />
    </>
  );
}
