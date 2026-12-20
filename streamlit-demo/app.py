import os
import streamlit as st
from service import check_pair

st.set_page_config(page_title="OpiCalc interaction reference", page_icon="💊")
st.title("Medication interaction reference")
st.caption("Synthetic demonstration using the OpiCalc API. Do not enter patient data.")

names = ["aspirin", "warfarin", "amoxicillin", "fluconazole"]
with st.form("pair"):
    first = st.selectbox("First medication", names)
    second = st.selectbox("Second medication", names, index=1)
    submitted = st.form_submit_button("Look up reference")

if submitted:
    if first == second:
        st.warning("Choose two different medications.")
    elif not os.getenv("OPICALC_API_KEY"):
        st.error("Set OPICALC_API_KEY in the server environment first.")
    else:
        try:
            result = check_pair(first, second)
        except Exception:
            st.error("The API request failed. Check server configuration and API access.")
        else:
            st.json(result)
            st.info("A missing interaction match does not establish safety.")
