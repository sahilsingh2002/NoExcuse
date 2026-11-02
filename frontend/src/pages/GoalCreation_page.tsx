import Sidebar from '@/components/sidebar/Sidebar';
import GoalCreationPage from '@/components/goals/GoalCreationPage';

function GoalCreation_page() {
  return (
    <div className="h-full flex bg-background">
      <Sidebar />
      <main className="flex-1 h-screen overflow-y-auto">
        <GoalCreationPage />
      </main>
    </div>
  );
}

export default GoalCreation_page;
