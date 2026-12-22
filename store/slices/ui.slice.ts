import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SearchParams } from "../api/endpoints/caregivers.endpoints";

interface UiState {
  sidebarOpen: boolean;
  searchFilters: SearchParams;
}

const initialState: UiState = {
  sidebarOpen: true,
  searchFilters: {},
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSearchFilters: (state, action: PayloadAction<Partial<SearchParams>>) => {
      state.searchFilters = { ...state.searchFilters, ...action.payload };
    },
    replaceSearchFilters: (state, action: PayloadAction<SearchParams>) => {
      state.searchFilters = action.payload;
    },
    clearSearchFilters: (state) => {
      state.searchFilters = {};
    },
  },
});

export const {
  toggleSidebar,
  setSearchFilters,
  replaceSearchFilters,
  clearSearchFilters,
} = uiSlice.actions;
export const uiReducer = uiSlice.reducer;

export const selectSearchFilters = (state: { ui: UiState }) =>
  state.ui.searchFilters;
