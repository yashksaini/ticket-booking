import { useAppSelector } from "../../hooks/reduxHooks";

const Dashboard = () => {
  const { user } = useAppSelector((state) => state.auth);
  return (
    <div>
      {user?.role} {user?.email}
    </div>
  );
};

export default Dashboard;
