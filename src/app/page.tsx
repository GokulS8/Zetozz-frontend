'use client'
import Home_main from "./Home/Home_main";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { getProfile } from "../store/thunks/profileThunk";
import { useGeneralContext } from "../context/generalContext";
export default function Home() {
  const dispatch = useDispatch<any>();
  const { logedin } = useGeneralContext()
  useEffect(() => {
    if (logedin) {
      dispatch(getProfile());
    }
  }, [dispatch, logedin]);
  return (
    <div>
      <Home_main />
    </div>
  );
}
