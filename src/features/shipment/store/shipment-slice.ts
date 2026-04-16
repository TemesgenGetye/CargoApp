import { ApiError } from '@/features/auth/api/client';
import type { AuthState } from '@/features/auth/store/auth-slice';
import { cancelShipment, createShipment, listCargoTypes, listShipments } from '@/features/shipment/api/shipment-api';
import type { CargoType, CreateShipmentPayload, Shipment } from '@/features/shipment/api/types';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

type RootWithAuth = { auth: AuthState };

export type ShipmentFlowState = {
  cargoTypes: CargoType[];
  cargoStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  cargoError: string | null;
  shipments: Shipment[];
  shipmentsStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  shipmentsError: string | null;
};

const initialState: ShipmentFlowState = {
  cargoTypes: [],
  cargoStatus: 'idle',
  cargoError: null,
  shipments: [],
  shipmentsStatus: 'idle',
  shipmentsError: null,
};

export const fetchCargoTypes = createAsyncThunk(
  'shipment/fetchCargoTypes',
  async (_, { getState, rejectWithValue }) => {
    const access = (getState() as RootWithAuth).auth.accessToken;
    try {
      return await listCargoTypes(access);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Could not load cargo types';
      return rejectWithValue(msg);
    }
  }
);

export const createShipmentThunk = createAsyncThunk(
  'shipment/create',
  async (payload: CreateShipmentPayload, { getState, rejectWithValue }) => {
    const access = (getState() as RootWithAuth).auth.accessToken;
    if (!access) {
      return rejectWithValue('Sign in to create a shipment');
    }
    try {
      return await createShipment(access, payload);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Could not create shipment';
      return rejectWithValue(msg);
    }
  }
);

export const fetchShipments = createAsyncThunk(
  'shipment/fetchShipments',
  async (_, { getState, rejectWithValue }) => {
    const access = (getState() as RootWithAuth).auth.accessToken;
    if (!access) {
      return rejectWithValue('Sign in to view shipments');
    }
    try {
      return await listShipments(access);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Could not load shipments';
      return rejectWithValue(msg);
    }
  }
);

export const cancelShipmentThunk = createAsyncThunk(
  'shipment/cancel',
  async (shipmentId: number, { getState, rejectWithValue }) => {
    const access = (getState() as RootWithAuth).auth.accessToken;
    if (!access) {
      return rejectWithValue('Sign in to cancel');
    }
    try {
      return await cancelShipment(access, shipmentId);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Could not cancel shipment';
      return rejectWithValue(msg);
    }
  }
);

const shipmentSlice = createSlice({
  name: 'shipment',
  initialState,
  reducers: {
    clearShipmentErrors(state) {
      state.cargoError = null;
      state.shipmentsError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCargoTypes.pending, (state) => {
        state.cargoStatus = 'loading';
        state.cargoError = null;
      })
      .addCase(fetchCargoTypes.fulfilled, (state, action) => {
        state.cargoStatus = 'succeeded';
        state.cargoTypes = action.payload;
      })
      .addCase(fetchCargoTypes.rejected, (state, action) => {
        state.cargoStatus = 'failed';
        state.cargoError = (action.payload as string) ?? 'Failed';
      })
      .addCase(fetchShipments.pending, (state) => {
        state.shipmentsStatus = 'loading';
        state.shipmentsError = null;
      })
      .addCase(fetchShipments.fulfilled, (state, action) => {
        state.shipmentsStatus = 'succeeded';
        state.shipments = action.payload;
      })
      .addCase(fetchShipments.rejected, (state, action) => {
        state.shipmentsStatus = 'failed';
        state.shipmentsError = (action.payload as string) ?? 'Failed';
      })
      .addCase(createShipmentThunk.fulfilled, (state, action) => {
        const created = action.payload;
        const idx = state.shipments.findIndex((s) => s.id === created.id);
        if (idx >= 0) {
          state.shipments[idx] = created;
        } else {
          state.shipments = [created, ...state.shipments];
        }
      })
      .addCase(cancelShipmentThunk.fulfilled, (state, action) => {
        const updated = action.payload;
        const idx = state.shipments.findIndex((s) => s.id === updated.id);
        if (idx >= 0) {
          state.shipments[idx] = updated;
        }
      });
  },
});

export const { clearShipmentErrors } = shipmentSlice.actions;
export const shipmentReducer = shipmentSlice.reducer;
