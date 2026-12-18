import { deleteCompaction } from "../redux/slices/sessionSlice";
import { useAppDispatch } from "../redux/hooks";
import { compactConversation } from "../redux/thunks/compactConversation";
import { saveCurrentSession } from "../redux/thunks/session";

export const useCompactConversation = () => {
  const dispatch = useAppDispatch();

  return async (index: number) => {
    try {
      await dispatch(compactConversation({ index }));
    } catch (error) {
      console.error("Error compacting conversation:", error);
    }
  };
};

export const useDeleteCompaction = () => {
  const dispatch = useAppDispatch();

  return (index: number) => {
    // Update local state and save to persistence
    dispatch(deleteCompaction(index));
    dispatch(
      saveCurrentSession({
        openNewSession: false,
        generateTitle: false,
      }),
    );
  };
};
