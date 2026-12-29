import React, { useState, useEffect, useMemo, useRef } from "react";
import { flushSync } from "react-dom";
import { api, people } from "../api.js";
import { createStorage } from "../storage.js";
import LetterRegister from "../letters/LetterRegister.jsx";
import MyLetters, { MyLettersNotice } from "../letters/MyLetters.jsx";
import PendingLetters from "../letters/PendingLetters.jsx";
import { Logins, ReplacePerson } from "./People.jsx";
import ContractDetails from "./ContractDetails.jsx";

/* ============================================================
   DPR Control v3
   Stage checklist (editable) · task assignment with timelines
   · RA bill schedule · report register · reminders
   ============================================================ */

const DATA = {
 "stages": [
  {
   "id": "s0",
   "no": "0",
   "name": "Project Management"
  },
  {
   "id": "s1",
   "no": "1",
   "name": "Inception report & QAP"
  },
  {
   "id": "s2",
   "no": "2",
   "name": "Feasibility Report incl. Alignment Option Report"
  },
  {
   "id": "s3",
   "no": "3",
   "name": "LA & Clearance -I Report"
  },
  {
   "id": "s4",
   "no": "4",
   "name": "Detailed Project Report"
  },
  {
   "id": "s5",
   "no": "5",
   "name": "Civil work contract Agreement & Technical Schedule"
  },
  {
   "id": "s6",
   "no": "6",
   "name": "LA & Clearance II Report"
  },
  {
   "id": "s7",
   "no": "7",
   "name": "Land Award Report (LA-III Report)"
  },
  {
   "id": "s8",
   "no": "8",
   "name": "Land possession Report (LA-IV Report)"
  }
 ],
 "tasks": [
  {
   "id": "t0",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.1",
   "name": "Award of Project / LOA",
   "clerical": true
  },
  {
   "id": "t1",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.2",
   "name": "Submission of Performance security / Bank Guarantee/ FDR",
   "clerical": true
  },
  {
   "id": "t2",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.3",
   "name": "Signing the Tender Agreement",
   "clerical": true
  },
  {
   "id": "t3",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.4",
   "name": "Letter for Proceeding / Work order",
   "clerical": true
  },
  {
   "id": "t4",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.5",
   "name": "Issuance of Insurance Policy (As per tender requirement) i.e PL, PI & WC Policy etc.",
   "clerical": true
  },
  {
   "id": "t5",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.6",
   "name": "Preparation and Submission of Extension of Time Limit Proposal"
  },
  {
   "id": "t6",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.7",
   "name": "Preparation and Submission of Excess / Extra Proposal, if any"
  },
  {
   "id": "t7",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.8",
   "name": "Preparation of NPG Proposal (Network Planning Group)"
  },
  {
   "id": "t8",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.9",
   "name": "Preparation of PATSC Proposal (Project Appraisal & Technical Scrutiny Committee)"
  },
  {
   "id": "t9",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.10",
   "name": "Preparation of PPPAC Proposal (Public Private Partnership Appraisal Committee)"
  },
  {
   "id": "t10",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.11",
   "name": "Preparation of SFC Proposal (Standing Finance Committee)"
  },
  {
   "id": "t_pm0",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.12",
   "name": "Return of EMD",
   "clerical": true
  },
  {
   "id": "t_pm1",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.13",
   "name": "Completion Certificate",
   "clerical": true
  },
  {
   "id": "t_pm2",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.14",
   "name": "Return of Performance Security Deposit",
   "clerical": true
  },
  {
   "id": "t_pm3",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.15",
   "name": "Return of Addl. Performance Security Deposit",
   "clerical": true
  },
  {
   "id": "t_mpr",
   "stage": "s0",
   "group": null,
   "parent": null,
   "code": "0.16",
   "name": "Preparation and submission of MPR",
   "mpr": true
  },
  {
   "id": "t11",
   "stage": "s1",
   "group": null,
   "parent": null,
   "code": "1.1",
   "name": "Kick-off Meeting with client & preliminary Project site visit"
  },
  {
   "id": "t12",
   "stage": "s1",
   "group": null,
   "parent": null,
   "code": "1.2",
   "name": "Geometric Design of a Existing alignment"
  },
  {
   "id": "t13",
   "stage": "s1",
   "group": null,
   "parent": null,
   "code": "1.3",
   "name": "Submission of QAP"
  },
  {
   "id": "t14",
   "stage": "s1",
   "group": null,
   "parent": null,
   "code": "1.4",
   "name": "Exisitng Road & Existing Bridges, Culverts & Structures Inventory"
  },
  {
   "id": "t15",
   "stage": "s1",
   "group": null,
   "parent": null,
   "code": "1.5",
   "name": "Submission of Draft Inception Report"
  },
  {
   "id": "t16",
   "stage": "s1",
   "group": null,
   "parent": null,
   "code": "1.6",
   "name": "Presentation on Inception report"
  },
  {
   "id": "t17",
   "stage": "s1",
   "group": null,
   "parent": null,
   "code": "1.7",
   "name": "Comments of Client on Draft Inception Report & QAP"
  },
  {
   "id": "t18",
   "stage": "s1",
   "group": null,
   "parent": null,
   "code": "1.8",
   "name": "Submission of Final Inception Report & QAP"
  },
  {
   "id": "t19",
   "stage": "s1",
   "group": null,
   "parent": null,
   "code": "1.9",
   "name": "Approval of Final Inception Report & QAP"
  },
  {
   "id": "t20",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.1",
   "name": "Conducting Traffic surveys"
  },
  {
   "id": "t21",
   "stage": "s2",
   "group": null,
   "parent": "t20",
   "code": "2.1.1",
   "name": "Classified Traffic Volume count survey"
  },
  {
   "id": "t22",
   "stage": "s2",
   "group": null,
   "parent": "t20",
   "code": "2.1.2",
   "name": "Axle Load Survey"
  },
  {
   "id": "t23",
   "stage": "s2",
   "group": null,
   "parent": "t20",
   "code": "2.1.3",
   "name": "Origin & Destination survey"
  },
  {
   "id": "t24",
   "stage": "s2",
   "group": null,
   "parent": "t20",
   "code": "2.1.4",
   "name": "Intersection Volume Count (Turning movement survey)"
  },
  {
   "id": "t25",
   "stage": "s2",
   "group": null,
   "parent": "t20",
   "code": "2.1.5",
   "name": "Speed-Delay Survey"
  },
  {
   "id": "t26",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.2",
   "name": "Preparation of Traffic Report"
  },
  {
   "id": "t27",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.3",
   "name": "Geometric Design for various Alignment options"
  },
  {
   "id": "t28",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.4",
   "name": "Walkthrough on proposed new greenfield alignment/Bypass/Realignment /Existing alignment"
  },
  {
   "id": "t29",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.5",
   "name": "Public Consulation incl. consultation with Communities, Working NGOs & other stake-holders"
  },
  {
   "id": "t30",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.6",
   "name": "Final Geometric Design for various Alignment options"
  },
  {
   "id": "t31",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.7",
   "name": "Submission of Draft Alignment Options Report"
  },
  {
   "id": "t32",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.8",
   "name": "Submission of Draft Alignment Options presetation"
  },
  {
   "id": "t33",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.9",
   "name": "Approval of Alignment / Comments of Client on Alignment Options Report"
  },
  {
   "id": "t34",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.10",
   "name": "Submission of Final Alignment Report"
  },
  {
   "id": "t35",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.11",
   "name": "Approval of Final Alignment Report"
  },
  {
   "id": "t36",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.12",
   "name": "Exisitng Road Condition survey / NSV Survey (incl. Road inventory)"
  },
  {
   "id": "t37",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.13",
   "name": "Collection of Existing Sub-Grade Soil Sample & Testing / Trial pit investigation"
  },
  {
   "id": "t38",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.14",
   "name": "Pavement Structural Strenth Survey / FWD Test"
  },
  {
   "id": "t39",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.15",
   "name": "Pavement Design Analysis (With Different Options)"
  },
  {
   "id": "t40",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.16",
   "name": "Identification of Black Spots / Black Spots Audit report"
  },
  {
   "id": "t41",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.17",
   "name": "Existing Bridges, Culverts & Structures Condition survey"
  },
  {
   "id": "t42",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.18",
   "name": "Submission of Draft Feasibility Report (for Alignment recommend by DPR consultant)"
  },
  {
   "id": "t43",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.19",
   "name": "Comments of Client on Draft FS Report"
  },
  {
   "id": "t44",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.20",
   "name": "Submission of Final Feasibility Report"
  },
  {
   "id": "t45",
   "stage": "s2",
   "group": null,
   "parent": null,
   "code": "2.21",
   "name": "Approval of Final Feasibility Report"
  },
  {
   "id": "t46",
   "stage": "s3",
   "group": "LA",
   "parent": null,
   "code": "3.1",
   "name": "Publication of 3a / 10a Gazette Notification"
  },
  {
   "id": "t47",
   "stage": "s3",
   "group": "LA",
   "parent": null,
   "code": "3.2",
   "name": "Preparation of Draft 3A / 11 Notifications (Eligible for 1% Bonus)"
  },
  {
   "id": "t48",
   "stage": "s3",
   "group": "LA",
   "parent": null,
   "code": "3.3",
   "name": "Preparation of Estimated Cost of Land Acquisition"
  },
  {
   "id": "t49",
   "stage": "s3",
   "group": "LA",
   "parent": null,
   "code": "3.4",
   "name": "Preparation of Strip / LA Plan"
  },
  {
   "id": "t50",
   "stage": "s3",
   "group": "LA",
   "parent": null,
   "code": "3.5",
   "name": "Submission of Draft LA -I Report"
  },
  {
   "id": "t51",
   "stage": "s3",
   "group": "LA",
   "parent": null,
   "code": "3.6",
   "name": "Comments of Client on Draft LA -I Report"
  },
  {
   "id": "t52",
   "stage": "s3",
   "group": "LA",
   "parent": null,
   "code": "3.7",
   "name": "Submission of Final LA -I Report"
  },
  {
   "id": "t53",
   "stage": "s3",
   "group": "LA",
   "parent": null,
   "code": "3.8",
   "name": "Approval of Final LA -I Report"
  },
  {
   "id": "t54",
   "stage": "s3",
   "group": "Utility",
   "parent": null,
   "code": "3.9",
   "name": "Identification of surface utilities (Field Study)"
  },
  {
   "id": "t55",
   "stage": "s3",
   "group": "Utility",
   "parent": null,
   "code": "3.10",
   "name": "Identification of sub-surface utilities (Field Study) / GPR Survey"
  },
  {
   "id": "t56",
   "stage": "s3",
   "group": "Utility",
   "parent": null,
   "code": "3.11",
   "name": "Identification of Tentative Cost of relocation"
  },
  {
   "id": "t57",
   "stage": "s3",
   "group": "Utility",
   "parent": null,
   "code": "3.12",
   "name": "Submission of Utility Shifting proposals to user agency"
  },
  {
   "id": "t72",
   "stage": "s3",
   "group": "Utility",
   "parent": null,
   "code": "3.13",
   "name": "Submission of Utility relocation/ Utility plan with Detailed Utility statement"
  },
  {
   "id": "t_util1",
   "stage": "s3",
   "group": "Utility",
   "parent": null,
   "code": "3.14",
   "name": "Submission of Utility-I Report"
  },
  {
   "id": "t73",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.15",
   "name": "Initial consultation with competent authority"
  },
  {
   "id": "t74",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.16",
   "name": "Submission of Clearance proposals - Protected Forest"
  },
  {
   "id": "t75",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.17",
   "name": "Submission of Clearance proposals - Reserved Forest"
  },
  {
   "id": "t76",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.18",
   "name": "Submission of Clearance proposals - FRA Certificate"
  },
  {
   "id": "t77",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.19",
   "name": "Submission of Clearance proposals - Environment Clearance"
  },
  {
   "id": "t78",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.20",
   "name": "Submission of Clearance proposals - Wildlife Clearance"
  },
  {
   "id": "t79",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.21",
   "name": "Submission of Clearance proposals - CRZ Clearance"
  },
  {
   "id": "t80",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.22",
   "name": "Submission of Clearance proposals - Inlandwater Clearance"
  },
  {
   "id": "t81",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.23",
   "name": "Submission of Clearance proposals - Railway Clearance /GAD Submission"
  },
  {
   "id": "t82",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.24",
   "name": "Submission of Clearance proposals - Irrigation Clearance /GAD Submission"
  },
  {
   "id": "t83",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.25",
   "name": "Submission of Clearance proposals - Archeology Clearance -State protected"
  },
  {
   "id": "t84",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.26",
   "name": "Submission of Clearance proposals - Archeology Clearance-Central protected"
  },
  {
   "id": "t85",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.27",
   "name": "Submission of Clearance proposals - NHAI /GAD Submission"
  },
  {
   "id": "t86",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.28",
   "name": "Submission of Clearance proposals - State PWD/GAD Submission"
  },
  {
   "id": "t87",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.29",
   "name": "Submission of Clearance proposals - Panchayat /GAD Submission"
  },
  {
   "id": "t88",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.30",
   "name": "Submission of Clearance proposals - Local Govt. Body/GAD Submission"
  },
  {
   "id": "t89",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.31",
   "name": "Submission of Clearance proposals - R&B Design Circle (Span>60m)"
  },
  {
   "id": "t90",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.32",
   "name": "Submission of Clearance proposals - NIT (GAD Submission) (Span<= 60m)"
  },
  {
   "id": "t91",
   "stage": "s3",
   "group": "Clearance",
   "parent": null,
   "code": "3.33",
   "name": "Submission of Clearance -I Report"
  },
  {
   "id": "t92",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.1",
   "name": "Detailed Topographic Survey (on Approved alignment / Deemed to be approved alignment)"
  },
  {
   "id": "t93",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.2",
   "name": "Draft Plan - Profile Design of Highway"
  },
  {
   "id": "t94",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.3",
   "name": "Finalised Proposed Strcuture list"
  },
  {
   "id": "t95",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.4",
   "name": "Hydraulic & Hydrological Investigation report"
  },
  {
   "id": "t96",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.5",
   "name": "Geo-technical and sub-soil explorations report (Nos.of GT Inconsultation with Soil & Project Team)"
  },
  {
   "id": "t97",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.6",
   "name": "Final Plan - Profile Design of Highway (Inconsultation Design dept.) (with Prior approval of client)"
  },
  {
   "id": "t98",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.7",
   "name": "Preparation of Detialed Estimate of Highway (incl. Final TCS & Lane Configuration)"
  },
  {
   "id": "t99",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.8",
   "name": "Preparation of Proposed Structures GADs"
  },
  {
   "id": "t100",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.9",
   "name": "Preparation of Detialed Estimate of Proposed Structures"
  },
  {
   "id": "t101",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.10",
   "name": "Preparation of Design Based Report (DBR) (Road and strutuers)"
  },
  {
   "id": "t102",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.11",
   "name": "Preparation of Misc. Drawings ( Road furniture plan, Junction improvement etc..)"
  },
  {
   "id": "t103",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.12",
   "name": "Preparation of Drainage Design Report"
  },
  {
   "id": "t104",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.13",
   "name": "Preparation of Drainage plan"
  },
  {
   "id": "t105",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.14",
   "name": "Economic and financial analysis report"
  },
  {
   "id": "t106",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.15",
   "name": "Environmental Assessment Report including Environmental management Plan (EMP)"
  },
  {
   "id": "t107",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.16",
   "name": "Socio Economic impact Study (Initial social assessment/ preliminary LA resettlement plan) Resettlement Action Plan (RAP)"
  },
  {
   "id": "t108",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.17",
   "name": "Submission of Draft Detailed Project Report (on Approved Alignment)"
  },
  {
   "id": "t109",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.18",
   "name": "Comments of Client on Draft DPR"
  },
  {
   "id": "t110",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.19",
   "name": "Submission of Final Detailed Project Report"
  },
  {
   "id": "t111",
   "stage": "s4",
   "group": null,
   "parent": null,
   "code": "4.20",
   "name": "Approval of Final Detailed Project Report"
  },
  {
   "id": "t112",
   "stage": "s5",
   "group": null,
   "parent": null,
   "code": "5.1",
   "name": "Preparation of Technical Schedule (A,B,C,D) (Need for SFC..)"
  },
  {
   "id": "t113",
   "stage": "s5",
   "group": null,
   "parent": null,
   "code": "5.2",
   "name": "Submission of Draft Civil work contract Agreement with technical schedule"
  },
  {
   "id": "t114",
   "stage": "s5",
   "group": null,
   "parent": null,
   "code": "5.3",
   "name": "Submission of Bid Documents (RFP / NIT etc..)"
  },
  {
   "id": "t115",
   "stage": "s5",
   "group": null,
   "parent": null,
   "code": "5.4",
   "name": "Comments of Client on Draft Civil work contract Agreement with technical schedule"
  },
  {
   "id": "t116",
   "stage": "s5",
   "group": null,
   "parent": null,
   "code": "5.5",
   "name": "Submission of Bid Documents & Civil work Contract Agreement incl. Technical Schedule"
  },
  {
   "id": "t117",
   "stage": "s5",
   "group": null,
   "parent": null,
   "code": "5.6",
   "name": "Approval of Bid Documents & Civil work Contract Agreement incl. Technical Schedule"
  },
  {
   "id": "t118",
   "stage": "s5",
   "group": null,
   "parent": null,
   "code": "5.7",
   "name": "Prebid Query Reply"
  },
  {
   "id": "t119",
   "stage": "s5",
   "group": null,
   "parent": null,
   "code": "5.8",
   "name": "Packgae Award to Concessionaire/Contractor"
  },
  {
   "id": "t120",
   "stage": "s6",
   "group": "LA",
   "parent": null,
   "code": "6.1",
   "name": "Publication of 3A / 11 Gazette Notification"
  },
  {
   "id": "t121",
   "stage": "s6",
   "group": "LA",
   "parent": null,
   "code": "6.2",
   "name": "Fixing of Boundary pillar for PROW marking & Centre line marking"
  },
  {
   "id": "t122",
   "stage": "s6",
   "group": "LA",
   "parent": null,
   "code": "6.3",
   "name": "Joint measurement survey with DILR officials / competent authority"
  },
  {
   "id": "t123",
   "stage": "s6",
   "group": "LA",
   "parent": null,
   "code": "6.4",
   "name": "Valuation of existing properties atteched with the acquistion land"
  },
  {
   "id": "t124",
   "stage": "s6",
   "group": "LA",
   "parent": null,
   "code": "6.5",
   "name": "Publication of 3D Gazette Notification"
  },
  {
   "id": "t125",
   "stage": "s6",
   "group": "LA",
   "parent": null,
   "code": "6.6",
   "name": "Preparation of Final Strip / LA Plan"
  },
  {
   "id": "t126",
   "stage": "s6",
   "group": "LA",
   "parent": null,
   "code": "6.7",
   "name": "Submission of LA -II Report"
  },
  {
   "id": "t127",
   "stage": "s6",
   "group": "Utility",
   "parent": null,
   "code": "6.8",
   "name": "Joint site inspection with competent authority"
  },
  {
   "id": "t128",
   "stage": "s6",
   "group": "Utility",
   "parent": null,
   "code": "6.9",
   "name": "Submission of Utility Shifting Estimates / Quotation with NO upgradation certificate"
  },
  {
   "id": "t129",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.1",
   "name": "LT Lines"
  },
  {
   "id": "t130",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.2",
   "name": "HT Lines"
  },
  {
   "id": "t131",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.3",
   "name": "EHT Lines"
  },
  {
   "id": "t132",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.4",
   "name": "Water Pipeline"
  },
  {
   "id": "t133",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.5",
   "name": "Sewage Line"
  },
  {
   "id": "t134",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.6",
   "name": "Storm Water Line"
  },
  {
   "id": "t135",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.7",
   "name": "Hand Pumps"
  },
  {
   "id": "t136",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.8",
   "name": "OFC Line"
  },
  {
   "id": "t137",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.9",
   "name": "Telephone Cable Line"
  },
  {
   "id": "t138",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.10",
   "name": "GAS Line"
  },
  {
   "id": "t139",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.11",
   "name": "CNG Line"
  },
  {
   "id": "t140",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.12",
   "name": "Petrolium Line"
  },
  {
   "id": "t141",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.13",
   "name": "Gantry Board"
  },
  {
   "id": "t142",
   "stage": "s6",
   "group": "Utility",
   "parent": "t128",
   "code": "6.9.14",
   "name": "Hoarding Board"
  },
  {
   "id": "t143",
   "stage": "s6",
   "group": "Utility",
   "parent": null,
   "code": "6.10",
   "name": "Approval of Utility Shifting Estimates / Quotation"
  },
  {
   "id": "t144",
   "stage": "s6",
   "group": "Utility",
   "parent": null,
   "code": "6.11",
   "name": "Submission Final Utility relocation plan with Detailed Utility statement"
  },
  {
   "id": "t145",
   "stage": "s6",
   "group": "Utility",
   "parent": null,
   "code": "6.12",
   "name": "Submission of Utility-II Report"
  },
  {
   "id": "t146",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.13",
   "name": "Clearance approval - Protected Forest (Stage-1)"
  },
  {
   "id": "t147",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.14",
   "name": "Clearance approval - Protected Forest (Stage-2)"
  },
  {
   "id": "t148",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.15",
   "name": "Clearance approval - Reserved Forest (Stage-1)"
  },
  {
   "id": "t149",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.16",
   "name": "Clearance approval - Reserved Forest (Stage-2)"
  },
  {
   "id": "t150",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.17",
   "name": "Clearance approval - Environment Clearance"
  },
  {
   "id": "t151",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.18",
   "name": "Clearance Approval - Wildlife Clearance"
  },
  {
   "id": "t152",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.19",
   "name": "Clearance Approval - CRZ Clearance"
  },
  {
   "id": "t153",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.20",
   "name": "Clearance Approval - Inlandwater Clearance"
  },
  {
   "id": "t154",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.21",
   "name": "Clearance Approval - Railway Clearance / GAD Approval"
  },
  {
   "id": "t155",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.22",
   "name": "Clearance Approval - Irrigation Clearance / GAD Approval"
  },
  {
   "id": "t156",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.23",
   "name": "Clearance Approval - Archeology Clearance -State protected"
  },
  {
   "id": "t157",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.24",
   "name": "Clearance Approval - Archeology Clearance-Central protected"
  },
  {
   "id": "t158",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.25",
   "name": "Clearance Approval - NHAI / GAD Approval"
  },
  {
   "id": "t159",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.26",
   "name": "Clearance Approval - State PWD / GAD Approval"
  },
  {
   "id": "t160",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.27",
   "name": "Clearance Approval - Panchayat / GAD Approval"
  },
  {
   "id": "t161",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.28",
   "name": "Clearance Approval - Local Govt. Body / GAD Approval"
  },
  {
   "id": "t162",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.29",
   "name": "Clearance Approval - R&B Design Circle (Span>60m)"
  },
  {
   "id": "t163",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.30",
   "name": "Clearance Approval - NIT (GAD Submission) (Span<= 60m)"
  },
  {
   "id": "t164",
   "stage": "s6",
   "group": "Clearance",
   "parent": null,
   "code": "6.31",
   "name": "Submission of Final Clearance-II Report"
  },
  {
   "id": "t165",
   "stage": "s7",
   "group": null,
   "parent": null,
   "code": "7.1",
   "name": "Award Decleration (3G)"
  },
  {
   "id": "t166",
   "stage": "s7",
   "group": null,
   "parent": null,
   "code": "7.2",
   "name": "Submission of Land Award Report"
  },
  {
   "id": "t167",
   "stage": "s8",
   "group": null,
   "parent": null,
   "code": "8.1",
   "name": "Deposition of compensation amount by Govt. to CALA 3(H)"
  },
  {
   "id": "t168",
   "stage": "s8",
   "group": null,
   "parent": null,
   "code": "8.2",
   "name": "Disbursement to Land owners by CALA"
  },
  {
   "id": "t169",
   "stage": "s8",
   "group": null,
   "parent": null,
   "code": "8.3",
   "name": "Receipt of Land Possession Certificate 3 ( E)"
  },
  {
   "id": "t170",
   "stage": "s8",
   "group": null,
   "parent": null,
   "code": "8.4",
   "name": "Submission of Land possession Report"
  }
 ],
 "projects": [
  {
   "id": "p0",
   "name": "NH8C",
   "folder": "96",
   "projNo": "GPIR1501R",
   "client": "",
   "contractValue": 3796610.17,
   "received": 3606779.66,
   "progress": 0.95,
   "remark": "Excess Proposal & Final Bill is pending at EE, NH Ahmedabad office since Feb-25",
   "ongoing": "Y",
   "phase": "Completed",
   "start": "2016-02-09",
   "due": "2016-04-09",
   "status": "Final Payment of Rs. 2,24,000/- is pending since Feb-23 Excess Proposal is at EE NH Ahm office of Rs. 1.10 Cr. Is still pending since Feb-2025",
   "archived": true,
   "category": "DPR",
   "projState": "Completed"
  },
  {
   "id": "p1",
   "name": "Kerala NH766",
   "folder": "111",
   "projNo": "GPIR1502R",
   "client": "",
   "contractValue": 7277500.0,
   "received": 2183250.0,
   "progress": 0.3,
   "remark": "",
   "ongoing": "N",
   "phase": "In progress",
   "start": "2016-12-09",
   "due": "2017-05-08",
   "status": "-",
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p2",
   "name": "Pardi Kaprada NH848",
   "folder": "148",
   "projNo": "GPIR1701R",
   "client": "",
   "contractValue": 6410000.0,
   "received": 4166500.0,
   "progress": 0.65,
   "remark": "Sub of Final DPR",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2018-03-06",
   "due": "2018-05-19",
   "status": "HAM Schedule submitted to MoRTH July-2026. JMS Completed, 3A is completed , 3D is in Progress will be completed by Sep-2026 EOT & Excess Proposal is at DE NH Valsad office since Dec-2025",
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p3",
   "name": "Khokhra NH58",
   "folder": "150",
   "projNo": "GPIR1802R",
   "client": "",
   "contractValue": 11818000.0,
   "received": 10045300.0,
   "progress": 0.85,
   "remark": "Final Payment of Rs. 17,10,000/-pending at EE office since March-2026",
   "ongoing": "Y",
   "phase": "Completed",
   "start": "2018-09-19",
   "due": "2019-06-16",
   "status": "DPR Work Completed EOT Proposal is in progress at DEE NH Ahm office July-2026",
   "archived": true,
   "category": "DPR",
   "projState": "Completed"
  },
  {
   "id": "p4",
   "name": "Daman",
   "folder": "157",
   "projNo": "GPIR1801R",
   "client": "",
   "contractValue": 1713243.17,
   "received": 1325536.24,
   "progress": 0.77,
   "remark": "Legal",
   "ongoing": "N",
   "phase": "Completed",
   "start": "2018-05-07",
   "due": "2018-06-06",
   "status": "-",
   "archived": true,
   "category": "DPR",
   "projState": "Completed"
  },
  {
   "id": "p5",
   "name": "Dholera",
   "folder": "205",
   "projNo": "GPIR1901R",
   "client": "",
   "contractValue": 4980600.0,
   "received": 4532346.0,
   "progress": 0.91,
   "remark": "",
   "ongoing": "Y",
   "phase": "Completed",
   "start": "2019-08-19",
   "due": "2020-02-18",
   "status": "Work was Completed",
   "archived": true,
   "category": "DPR",
   "projState": "Completed"
  },
  {
   "id": "p6",
   "name": "Savli GIDC",
   "folder": "244",
   "projNo": "GPIR2001R",
   "client": "",
   "contractValue": 2965322.55,
   "received": 2965322.55,
   "progress": 1.0,
   "remark": "Completed",
   "ongoing": "N",
   "phase": "Completed",
   "start": "2020-09-10",
   "due": "2021-03-09",
   "status": "-",
   "archived": true,
   "category": "DPR",
   "projState": "Completed"
  },
  {
   "id": "p7",
   "name": "RE Park",
   "folder": "248",
   "projNo": "GPIR2002R",
   "client": "",
   "contractValue": 2231500.0,
   "received": 2231500.0,
   "progress": 1.0,
   "remark": "Diversion",
   "ongoing": "Y",
   "phase": "Completed",
   "start": "2020-11-09",
   "due": "2021-01-08",
   "status": "-",
   "archived": true,
   "category": "DPR",
   "projState": "Completed"
  },
  {
   "id": "p8",
   "name": "VUDA TP-22 PMC",
   "folder": "261",
   "projNo": "GPIR2003R",
   "client": "",
   "contractValue": 1758789.67,
   "received": 0.0,
   "progress": 0.0,
   "remark": "",
   "ongoing": "N",
   "phase": "In progress",
   "start": "2021-02-12",
   "due": "2021-03-14",
   "status": "-",
   "category": "PMC",
   "projState": "In progress"
  },
  {
   "id": "p9",
   "name": "Rajpipla bypass",
   "folder": "301",
   "projNo": "GPIR2101R",
   "client": "",
   "contractValue": 1227966.0,
   "received": 552584.7,
   "progress": 0.45,
   "remark": "5th Gramsabha for Vavdi village was held on 27/05/2026 and comes to negative resolution. After Positvie resolution Section-11 will commence.",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2022-02-23",
   "due": "2023-02-22",
   "status": "Section-10(A) Published for all 5 Villages on Jun-2024 Section-11 is for 4 villages at Prant office from April-26 DPR is submitted to Division office on Jan-2024.",
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p10",
   "name": "Palanpur bypass",
   "folder": "310",
   "projNo": "GPIR2102R",
   "client": "",
   "contractValue": 2458170.0,
   "received": 1577161.87,
   "progress": 0.64,
   "remark": "Intechange development options approval is pending from Competent Authority since Jun-26",
   "ongoing": "Y",
   "phase": "Completed",
   "start": "2022-03-22",
   "due": "2023-09-21",
   "status": "Work was Completed Extra work for intechange development at jagana junctions Options was submitted on Jun-2026",
   "archived": true,
   "category": "DPR",
   "projState": "Completed"
  },
  {
   "id": "p11",
   "name": "VUDA Ring Road PMC",
   "folder": "318",
   "projNo": "GPIR2201R",
   "client": "",
   "contractValue": 416191.97,
   "received": 416191.97,
   "progress": 1.0,
   "remark": "Completed",
   "ongoing": "N",
   "phase": "Completed",
   "start": "",
   "due": "",
   "status": "-",
   "archived": true,
   "category": "PMC",
   "projState": "Completed"
  },
  {
   "id": "p12",
   "name": "Andhra NH216 PMC",
   "folder": "326",
   "projNo": "GSPM2201R",
   "client": "",
   "contractValue": 36588460.0,
   "received": 21953076.0,
   "progress": 0.6,
   "remark": "60-GDR/40 Dhruv",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "",
   "due": "",
   "status": "-",
   "category": "PMC",
   "projState": "In progress"
  },
  {
   "id": "p13",
   "name": "Coimbatore",
   "folder": "329",
   "projNo": "GPIR2202R",
   "client": "",
   "contractValue": 5126390.0,
   "received": 2306875.5,
   "progress": 0.45,
   "remark": "",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "",
   "due": "",
   "status": "-",
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p14",
   "name": "BAUDA-Zhagadiya PMC",
   "folder": "335",
   "projNo": "GSPM2203R",
   "client": "",
   "contractValue": 3670710.0,
   "received": 917677.5,
   "progress": 0.25,
   "remark": "Completed",
   "ongoing": "N",
   "phase": "Completed",
   "start": "",
   "due": "",
   "status": "-",
   "archived": true,
   "category": "PMC",
   "projState": "Completed"
  },
  {
   "id": "p15",
   "name": "Madurai Bypass",
   "folder": "338",
   "projNo": "GPIR2204R",
   "client": "",
   "contractValue": 6806500.0,
   "received": 680650.0,
   "progress": 0.1,
   "remark": "Foreclosure Amount",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "",
   "due": "",
   "status": "-",
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p16",
   "name": "NH8C -Flyover",
   "folder": "383",
   "projNo": "GPIB22003",
   "client": "",
   "contractValue": 1833923.73,
   "received": 1742227.54,
   "progress": 0.95,
   "remark": "",
   "ongoing": "Y",
   "phase": "Completed",
   "start": "",
   "due": "",
   "status": "-",
   "archived": true,
   "category": "DPR",
   "projState": "Completed"
  },
  {
   "id": "p17",
   "name": "Nagaland PMC",
   "folder": "361",
   "projNo": "GSPM2204R",
   "client": "",
   "contractValue": 33834940.0,
   "received": 8416441.32,
   "progress": 0.25,
   "remark": "After Alignment confirmation",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "",
   "due": "",
   "status": "-",
   "category": "PMC",
   "projState": "In progress"
  },
  {
   "id": "p18",
   "name": "Surat HSC",
   "folder": "369",
   "projNo": "GSIR2302R",
   "client": "",
   "contractValue": 1948918.64,
   "received": 292337.8,
   "progress": 0.15,
   "remark": "TS and DTP approval payment of Rs. 6.89 Laksh was pending since 12 Months",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2023-07-10",
   "due": "2025-07-09",
   "status": "DPR work was completed and Agency is appoint Detailed Design work for VUPs is in Progress Section-10(A) Published for 2 Villages on Feb-2025 and Pending for 1 village at Mehsul Dept. since Jun-26 and For 1 village under SUDA will be under JMS process Section-11 is for 2 villages was pulblished at April-25 Section-19 for kapletha village was published on April-26",
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p19",
   "name": "Navsari HSC",
   "folder": "377",
   "projNo": "GSIR2304R",
   "client": "",
   "contractValue": 1948918.64,
   "received": 1364243.05,
   "progress": 0.7,
   "remark": "Pillar marking Extra payment of Rs.20,00,000/- still pending from Division office since Aug-2025. TS of Pillar marking Extra payment at EE office from Jan-26",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2023-08-03",
   "due": "2025-08-02",
   "status": "DPR work was completed and Agency is appoint Detailed Design work in Progress for VUPs, Maroli Flyyover and Mindhola river Major Bridge. Section-10(A) Published for all 7 Villages on July-2025 Section-11 is for all 7 villages was pulblished on Jan-2026 Section-12 (JMS) is Completed for all 7 villages on Jun-26 Section-19 for 1 village was at Prant office since May-2026 and remainng 6 Villages pending at Mehsul Dept. since Jun-26.",
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p20",
   "name": "Vadodara - SOU",
   "folder": "376",
   "projNo": "GSIR2305R",
   "client": "",
   "contractValue": 5900000.0,
   "received": 2500000.0,
   "progress": 0.5,
   "remark": "Pending GAD preparation payment for kelanpur and dabhoi elevated corridor નર્મદા જીલ્લાના ૧૭ ગામો પૈકી ૯ ગામોના સંમતિ ઠરાવ મળેલ છે જે પૈકી ૮ ગામો તા. ૨૧-૦૪-૨૦૨૬ કલમ-૧૧(૧)મહેસૂલ વિભાગમાં સાદર કરેલ છે. જેમાં સંમતિ ઠરાવ બાબતે ક્ષતિ આવેલ હોઈ, જે પુન: ગ્રામસભા યોજવામાં આવશે.",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2023-08-21",
   "due": "2025-08-20",
   "status": "Phase-1 DPR Work Completed and Execution work in progress. Phase-2 Work in Progress Dhadhar MJB GAD Approved , Jambuva MJB GAD under Approval since April-2026 Block Estimate of Kelanur and Dabhoi bypaasses for PAA submiteed Jun-2026 Section-10(A) Published for all 36 Villages on Nov-2025 Section-11 is for 19 villages was pulblished on Feb-2026 and Remaining villages of 9 Village at Prant office since March-26 and 8 villages at mehsul Dept. since April-2026. Section-15 - Objections under process for 17 Villages of Dabhoi Prant. Section-19 for 1 village-Kelanpur was at Prant office since May-2026",
   "taxPct": 0,
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p21",
   "name": "Assam NH427 PMC",
   "folder": "396",
   "projNo": "GSPM2301R",
   "client": "",
   "contractValue": 20637878.0,
   "received": 12382726.8,
   "progress": 0.6,
   "remark": "",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "",
   "due": "",
   "status": "-",
   "category": "PMC",
   "projState": "In progress"
  },
  {
   "id": "p22",
   "name": "Ankleshwar-Rajpipla",
   "folder": "397",
   "projNo": "GPIR2307R",
   "client": "",
   "contractValue": 18700000.0,
   "received": 5546610.17,
   "progress": 0.35,
   "remark": "Stage-I Forest clearance received, Payment of Rs. 2,14,89,501/- for Non PF, PF & RF was Pending from EE office since 2 Months Stage-II will receive after this payment deposition ભરુચ જીલ્લાના 22 ગામની કલમ- ૧૧(૧) માટે ગ્રામસભાના સંમતિ ઠરાવ મેળવવા માટેની કાર્યવાહી પ્રગતિ હેઠળ છે. નર્મદા જીલ્લાના ૧૫ ગામો પૈકી ૧૦ ગામોમાં સંમતિ ઠરાવ મળેલ છે. બાકી ૫ ગામોમાં પુન: ગ્રામસભાનું આયોજન કરેલ છે. સંમતી ઠરાવ બાદ કલમ ૧૧(૧) કાર્યવાહી થશે.",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2024-01-25",
   "due": "2026-01-24",
   "status": "Phase-1 DPR Work Completed, Execution work in progress. Phase-2 Work in Progress, P&P Prepared , Block Estimate prepared. Section-10(A) Published for 42 Villages on Nov-2025 and for 2 Villages at Prant office since Dec-2025. Section-11 is for 4 villages was pulblished on Feb-2026 and Remaining villages of 37 Village at Prant office since March-26",
   "taxPct": 0,
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p23",
   "name": "Porbandar DPR",
   "folder": "414",
   "projNo": "GPIR2308R",
   "client": "",
   "contractValue": 3467500.0,
   "received": 1028495.76,
   "progress": 0.35,
   "remark": "JMS pending Since April-26 due to Pending Payment to DILR officials",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2024-03-14",
   "due": "2026-03-14",
   "status": "DPR Submission in Progress will be submitted on Aug-2026. Section-10(A) Published for 1 Villages on Jan-2026 Section-11 Published for 1 Villages on April-26 Section-19 will be Published for 1 Villages on Jan-27 after JMS.",
   "taxPct": 0,
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p24",
   "name": "Amod Dahej",
   "folder": "415",
   "projNo": "GSIR2401R",
   "client": "",
   "contractValue": 16900000.0,
   "received": 7877118.64,
   "progress": 0.55,
   "remark": "JMS pending Since March-26 due to Pending Payment to DILR officials for Amod Taluka. વાગરા તાલુકાની JMS માટેની માપણી ફી ભરપાઈ થઈ ગયેલ છે. DILR શ્રી પાસે માપણીની તારીખ મેળવવાની કામગિરિ પ્રગતિ હેઠળ છે",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2025-01-07",
   "due": "2027-07-06",
   "status": "DPR Work Completed/Agency appointed Section-10(A) Published for 9 Villages on Sep-2025 and remaining 2 Villages at prant office since Dec-25 Section-11 Published for 8 Villages on Jan-26 and remaining 1 village at Prant office since March-26. Section-19 will be Published for 1 Villages on Jan-27 after JMS.",
   "taxPct": 0,
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p25",
   "name": "VUDA Green Road PMC",
   "folder": "418",
   "projNo": "GSPM2501R",
   "client": "",
   "contractValue": 40305737.84,
   "received": 0.0,
   "progress": 0.0,
   "remark": "",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "",
   "due": "",
   "status": "-",
   "taxPct": 18.0,
   "category": "PMC",
   "projState": "In progress"
  },
  {
   "id": "p26",
   "name": "VUDA Samyala ROB PMC",
   "folder": "419",
   "projNo": "GSPM2301S",
   "client": "",
   "contractValue": null,
   "received": 0.0,
   "progress": null,
   "remark": "",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "",
   "due": "",
   "status": "-",
   "category": "PMC",
   "projState": "In progress"
  },
  {
   "id": "p27",
   "name": "NH-64 DPR",
   "folder": "421",
   "projNo": "GSIR2507R",
   "client": "",
   "contractValue": 39520667.0,
   "received": 3952066.7,
   "progress": 0.1,
   "remark": "",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2026-02-02",
   "due": "2027-07-27",
   "status": "Feasibility is in progress - Alignment option report is in progress will be submit on July-26",
   "taxPct": 18.0,
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p28",
   "name": "Netrang DPR",
   "folder": "422A",
   "projNo": "GSIR2509R",
   "client": "",
   "contractValue": 44492000.0,
   "received": 15572200.0,
   "progress": 0.35,
   "remark": "",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "",
   "due": "",
   "status": "-",
   "taxPct": 18.0,
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p29",
   "name": "Dahod DPR",
   "folder": "422B",
   "projNo": "GSIR2509R",
   "client": "",
   "contractValue": 46816000.0,
   "received": 1170400.0,
   "progress": 0.03,
   "remark": "",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "",
   "due": "",
   "status": "-",
   "taxPct": 18.0,
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p30",
   "name": "Navsari SER",
   "folder": "423",
   "projNo": "GSIR2511R",
   "client": "",
   "contractValue": 37350000.0,
   "received": 0.0,
   "progress": 0.0,
   "remark": "Pending for Alignment approval from concern authority after that we can Submit DPR Pending payment of Identiifcation of SER Roads of Rs. 37 Lakhs since May-2026",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2026-03-27",
   "due": "2027-09-18",
   "status": "Identiifcation of SER Roads was submitted on April-26 TOPO Survey Completed on May-2026 Alignment Options report submitted on Jun-26",
   "taxPct": 18.0,
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p31",
   "name": "Bhavnagar DPR",
   "folder": "424",
   "projNo": "GSIR2602R",
   "client": "",
   "contractValue": 11211330.0,
   "received": 5045098.5,
   "progress": 45.0,
   "remark": "",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "",
   "due": "",
   "status": "-",
   "taxPct": 18.0,
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p32",
   "name": "Tapi SER",
   "folder": "425",
   "projNo": "GSIR2603R",
   "client": "",
   "contractValue": 46002033.0,
   "received": 0.0,
   "progress": 0.0,
   "remark": "",
   "ongoing": "Y",
   "phase": "In progress",
   "start": "2026-05-21",
   "due": "2027-09-18",
   "status": "Topo Survey is in progress it will on hault due to heavy rainfall since 10 Days",
   "taxPct": 18.0,
   "category": "DPR",
   "projState": "In progress"
  },
  {
   "id": "p33",
   "name": "Waghodia Bypass",
   "folder": "427",
   "projNo": "GSIR2604R",
   "client": "",
   "contractValue": 6719000.0,
   "received": null,
   "progress": null,
   "remark": "",
   "ongoing": "",
   "phase": "Not started",
   "start": "",
   "due": "",
   "status": "WO Pending since 15 Days",
   "category": "DPR",
   "projState": "Not started"
  },
  {
   "id": "p34",
   "name": "Chota Udaipur Bypass",
   "folder": "428",
   "projNo": "GSIR2607R",
   "client": "",
   "contractValue": 8314000.0,
   "received": 0.0,
   "progress": 0.0,
   "remark": "BG will Deposite before 15/7/2026",
   "ongoing": "",
   "phase": "Not started",
   "start": "",
   "due": "",
   "status": "LOA Received on 1/7/2026",
   "taxPct": 18.0,
   "category": "DPR",
   "projState": "Not started"
  },
  {
   "id": "p35",
   "name": "NH 329A PMC",
   "folder": "",
   "projNo": "",
   "client": "",
   "contractValue": 16835550.0,
   "phase": "In progress",
   "taxPct": 18.0,
   "category": "PMC",
   "projState": "In progress"
  }
 ],
 "team": [
  "Aasim",
  "Ankit",
  "Aum",
  "Bhavesh",
  "Design Team",
  "DGM",
  "Gopal",
  "Govardhan",
  "Hardik",
  "Harsh",
  "Highway Design Team",
  "Hydro Team",
  "Jaimin",
  "Jaydeep",
  "Keyur",
  "Krupesh",
  "LA Team",
  "Mahesh",
  "Mrinal",
  "Prabhiksha",
  "Project Co-ordinator",
  "Project Team",
  "Rahul",
  "Rajnish",
  "Shyam",
  "Siddarth",
  "Survey Team",
  "Toshit",
  "Viren",
  "Yashshwini"
 ],
 "rules": [
  [
   "lt lines",
   "Rahul"
  ],
  [
   "ht lines",
   "Rahul"
  ],
  [
   "eht lines",
   "Rahul"
  ],
  [
   "gantry",
   "Rahul"
  ],
  [
   "hoarding",
   "Rahul"
  ],
  [
   "water pipeline",
   "Mrinal"
  ],
  [
   "sewage",
   "Mrinal"
  ],
  [
   "storm water",
   "Mrinal"
  ],
  [
   "hand pump",
   "Mrinal"
  ],
  [
   "ofc",
   "Mahesh"
  ],
  [
   "telephone",
   "Mahesh"
  ],
  [
   "gas line",
   "Mahesh"
  ],
  [
   "cng",
   "Mahesh"
  ],
  [
   "petrolium",
   "Mahesh"
  ],
  [
   "utility shifting plan",
   "Jaimin"
  ],
  [
   "utility",
   "Aum"
  ],
  [
   "traffic",
   "Prabhiksha"
  ],
  [
   "nsv",
   "Prabhiksha"
  ],
  [
   "origin",
   "Prabhiksha"
  ],
  [
   "axle",
   "Prabhiksha"
  ],
  [
   "speed-delay",
   "Prabhiksha"
  ],
  [
   "intersection volume",
   "Prabhiksha"
  ],
  [
   "economic and financial",
   "Prabhiksha"
  ],
  [
   "crz",
   "Prabhiksha"
  ],
  [
   "fwd",
   "Yashshwini"
  ],
  [
   "pavement",
   "Yashshwini"
  ],
  [
   "sub-grade",
   "Yashshwini"
  ],
  [
   "material",
   "Yashshwini"
  ],
  [
   "environment",
   "Yashshwini"
  ],
  [
   "emp",
   "Yashshwini"
  ],
  [
   "socio economic",
   "Yashshwini"
  ],
  [
   "rap",
   "Yashshwini"
  ],
  [
   "wildlife",
   "Hardik"
  ],
  [
   "esz",
   "Hardik"
  ],
  [
   "drainage",
   "Hardik"
  ],
  [
   "hydraulic",
   "Hardik"
  ],
  [
   "black spot",
   "Hardik"
  ],
  [
   "safety audit",
   "Hardik"
  ],
  [
   "archeology",
   "Ankit"
  ],
  [
   "inlandwater",
   "Ankit"
  ],
  [
   "strip",
   "Ankit"
  ],
  [
   "land",
   "Ankit"
  ],
  [
   "3a",
   "Ankit"
  ],
  [
   "3(a)",
   "Ankit"
  ],
  [
   "3d",
   "Ankit"
  ],
  [
   "award",
   "Ankit"
  ],
  [
   "cadastral",
   "Ankit"
  ],
  [
   "possession",
   "Ankit"
  ],
  [
   "dilr",
   "Ankit"
  ],
  [
   "boundary pillar",
   "Ankit"
  ],
  [
   "nhai",
   "Aum"
  ],
  [
   "irrigation",
   "Bhavesh"
  ],
  [
   "state pwd",
   "Bhavesh"
  ],
  [
   "panchayat",
   "Bhavesh"
  ],
  [
   "local govt",
   "Bhavesh"
  ],
  [
   "railway",
   "Krupesh"
  ],
  [
   "design circle",
   "Krupesh"
  ],
  [
   "nit",
   "Krupesh"
  ],
  [
   "gad",
   "Krupesh"
  ],
  [
   "structure",
   "Krupesh"
  ],
  [
   "bridge",
   "Krupesh"
  ],
  [
   "culvert",
   "Krupesh"
  ],
  [
   "geo-technical",
   "Krupesh"
  ],
  [
   "forest",
   "Viren"
  ],
  [
   "fra",
   "Viren"
  ],
  [
   "inception",
   "Viren"
  ],
  [
   "qap",
   "Viren"
  ],
  [
   "clearance",
   "Viren"
  ],
  [
   "topographic",
   "Survey Team"
  ],
  [
   "road furniture",
   "Siddarth"
  ],
  [
   "toll",
   "Siddarth"
  ],
  [
   "rest area",
   "Siddarth"
  ],
  [
   "bus bay",
   "Keyur"
  ],
  [
   "truck lay",
   "Keyur"
  ],
  [
   "tcs",
   "Harsh"
  ],
  [
   "plan - profile",
   "Jaimin"
  ],
  [
   "plan-profile",
   "Jaimin"
  ],
  [
   "junction",
   "Jaimin"
  ],
  [
   "geometric design",
   "Highway Design Team"
  ],
  [
   "alignment",
   "Aum"
  ],
  [
   "feasibility",
   "Aum"
  ],
  [
   "walkthrough",
   "Aum"
  ],
  [
   "public consulation",
   "Aum"
  ],
  [
   "bid document",
   "Project Co-ordinator"
  ],
  [
   "schedule",
   "Project Co-ordinator"
  ],
  [
   "agreement",
   "Project Co-ordinator"
  ],
  [
   "npg",
   "Project Co-ordinator"
  ],
  [
   "patsc",
   "Project Co-ordinator"
  ],
  [
   "pppac",
   "Project Co-ordinator"
  ],
  [
   "sfc",
   "Project Co-ordinator"
  ],
  [
   "insurance",
   "Project Co-ordinator"
  ],
  [
   "security",
   "Project Co-ordinator"
  ],
  [
   "proposal",
   "Project Co-ordinator"
  ]
 ],
 "billTemplate": [
  {
   "name": "Submission of final QAP and Inception Report",
   "pct": 2.5
  },
  {
   "name": "Approval of final Alignment Report",
   "pct": 10
  },
  {
   "name": "Submission of LAC-1 and LAC-2 proposals",
   "pct": 10
  },
  {
   "name": "Submission of Final Feasibility Report",
   "pct": 7.5
  },
  {
   "name": "Submission of 3(a) notification and draft 3A",
   "pct": 5
  },
  {
   "name": "Submission of all utility shifting proposals",
   "pct": 5
  },
  {
   "name": "Submission of bidding documents and technical schedules",
   "pct": 5
  },
  {
   "name": "Submission and approval of Final DPR",
   "pct": 5
  },
  {
   "name": "Appraisal of project by PATSC / IAC",
   "pct": 5
  },
  {
   "name": "Stage-I clearances (forest, environment, wildlife)",
   "pct": 5
  }
 ],
 "ledger": []
};

const STATUSES = ["Not started", "In progress", "Review", "Compliance", "Submitted", "Not applicable"];
// Statuses where the work sits with the employee; Review sits with the DGM.
const WITH_EMPLOYEE = ["In progress", "Compliance"];
const csvCell = (v) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const downloadFile = (name, mime, text) => {
  const blob = new Blob([text], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
};
const FIRM = {
  name: "GEO DESIGNS & RESEARCH (P) LTD.",
  address: "B-10 Krishna Industrial Estate, Gorwa Estate, Vadodara - 390016.  www.geogroup.in / email: info@geogroup.in",
};
const printStyles = (paper, land) => `@page { size: ${paper} ${land ? "landscape" : "portrait"}; margin: 12mm; }
  body { font-family: Arial, Helvetica, sans-serif; color: #000; }
  h1 { font-size: 15pt; margin: 0 0 2mm; }
  .meta { font-size: 9pt; color: #444; margin-bottom: 4mm; }
  table { width: 100%; border-collapse: collapse; font-size: ${paper === "A3" ? "9.5pt" : "8pt"}; }
  th, td { border: 0.4pt solid #999; padding: 1.6mm 2mm; text-align: left; vertical-align: top; }
  thead th { background: #e8ece8; font-weight: bold; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .firm { border: 1pt solid #1a5c35; padding: 2mm 3mm; margin-bottom: 3mm; }
  .firm b { font-size: 13pt; font-style: italic; }
  .firm div { font-size: 8.5pt; color: #1a5c35; }
  .voucher { page-break-after: always; }
  .voucher:last-child { page-break-after: auto; }
  .vhead td { border: 0.6pt solid #000; padding: 2mm; font-size: 9.5pt; }
  .sign td { border: none; border-top: 0.6pt solid #000; padding-top: 2mm; font-size: 9pt; }
  .r { text-align: right; }
  .c { text-align: center; }`;
const printDoc = (title, bodyHtml, paper, land) => {
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
<style>${printStyles(paper || "A4", land !== false)}</style></head><body>${bodyHtml}</body></html>`;
  const w = window.open("", "_blank");
  if (!w) { downloadFile(`${title}.html`, "text/html", html); return; }
  w.document.write(html); w.document.close();
  setTimeout(() => w.print(), 300);
};
const firmHead = () => `<div class="firm"><b>${FIRM.name}</b><div>${FIRM.address}</div></div>`;
const tableHtml = (head, rows) => `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead>`
  + `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c === null || c === undefined ? "" : String(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const EXPENSE_CATS = [
  "Advance from Office",
  "Advance Given to Staff",
  "Printing & Stationery",
  "Site / Office / GH / Misc. Exp",
  "Fooding",
  "Hotel Rent",
  "Fuel / Petrol / Diesel / CNG",
  "Vehicle Repairs & Maintenance",
  "Travel / Auto / Bus / Train / Air",
];
// The site expense sheet columns exclude the advance heads.
const fyOf = (iso) => {
  if (!iso) return "";
  const y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7));
  const s = m >= 4 ? y : y - 1;
  return `${s}-${String(s + 1).slice(2)}`;
};
const LETTER_CATS = ["Outward", "Inward", "Other"];
const ACTION_TYPES = ["Follow up", "Reply"];
const ACTION_STATES = ["Pending", "Completed", "Close"];
const nextSerial = (list) => {
  const nums = (list || []).map((l) => parseInt(l.serial, 10)).filter((n) => !isNaN(n));
  return String((nums.length ? Math.max(...nums) : 0) + 1);
};
// A back-dated letter slots in as 3a, 3b … and takes a fractional sortOrder,
// so nothing already numbered has to change.
const insertSerialAfter = (list, baseSerial) => {
  const base = parseInt(baseSerial, 10) || 0;
  const taken = (list || []).filter((l) => new RegExp(`^${base}[a-z]$`).test(String(l.serial)))
    .map((l) => String(l.serial).slice(-1));
  let letter = "a";
  while (taken.includes(letter)) letter = String.fromCharCode(letter.charCodeAt(0) + 1);
  const sibs = (list || []).filter((l) => Math.floor(Number(l.sortOrder) || 0) === base);
  const top = sibs.length ? Math.max(...sibs.map((l) => Number(l.sortOrder) || base)) : base;
  return { serial: `${base}${letter}`, sortOrder: Math.min(top + 0.01, base + 0.99) };
};
const nextOutwardSeq = (list) => {
  const seqs = (list || []).filter((l) => l.category === "Outward")
    .map((l) => parseInt(l.outwardSeq, 10)).filter((n) => !isNaN(n));
  return String((seqs.length ? Math.max(...seqs) : 0) + 1);
};
const buildOutwardNumber = (project, serial, outwardSeq) =>
  [project && project.projNo, project && project.folder, serial, outwardSeq].filter(Boolean).join("/");
const letterOpen = (l) => (l.needsReply && !l.repliedAt) || (!!l.actionType && !!l.actionStatus && l.actionStatus !== "Close");
/* ---------- the heading each checklist activity sits under ---------- */
// Taken from the firm's own "Detailed Activity Checklist for DPR Projects" sheet, with
// Project Management, Utility and Land Acquisition added for the work that sheet does not
// cover. An activity is found by its id, then by its name, then by the group or stage it
// sits in — so a library that was built by hand, with its own ids, still reads correctly.
// A heading chosen in Setup is stored on the activity itself and always wins.
const ACTIVITY_HEADINGS = [
  "Project Management",
  "Reconnaissance Survey",
  "Collection from field / Data Preparation",
  "Engineering survey & Investigaions",
  "Detailed Design",
  "Report Preparation & Submissions",
  "Authority Approval",
  "Clearances",
  "Utility",
  "Land Acquisition",
];
const ACTIVITY_HEAD_IDS = {
  "Project Management": "t0 t1 t2 t3 t4 t5 t6 t7 t8 t9 t10 t_pm0 t_pm1 t_pm2 t_pm3 t_mpr",
  "Reconnaissance Survey": "t11 t14 t28 t29 t41",
  "Collection from field / Data Preparation": "t37 t40 t94",
  "Engineering survey & Investigaions": "t20 t21 t22 t23 t24 t25 t36 t38 t92 t96 t121 t122",
  "Detailed Design": "t12 t27 t30 t39 t93 t95 t97 t98 t99 t100 t101 t102 t103 t104",
  "Report Preparation & Submissions":
    "t13 t15 t16 t18 t26 t31 t32 t34 t42 t44 t48 t49 t50 t52 t91 t105 t106 t107 t108 t110 t112 t113 " +
    "t114 t116 t118 t119 t123 t125 t126 t164 t166 t170",
  "Authority Approval": "t17 t19 t33 t35 t43 t45 t51 t53 t109 t111 t115 t117",
  "Clearances":
    "t73 t74 t75 t76 t77 t78 t79 t80 t81 t82 t83 t84 t85 t86 t87 t88 t89 t90 t146 t147 t148 t149 " +
    "t150 t151 t152 t153 t154 t155 t156 t157 t158 t159 t160 t161 t162 t163",
  "Utility":
    "t54 t55 t56 t57 t72 t_util1 t127 t128 t129 t130 t131 t132 t133 t134 t135 t136 t137 t138 t139 " +
    "t140 t141 t142 t143 t144 t145",
  "Land Acquisition": "t46 t47 t120 t124 t165 t167 t168 t169",
};
const ACTIVITY_HEAD_NAMES = {
  "Project Management":
    "award of project loa|submission of performance security bank guarantee fdr|" +
    "signing the tender agreement|letter for proceeding work order|" +
    "issuance of insurance policy as per tender requirement i e pl pi wc policy etc|" +
    "preparation and submission of extension of time limit proposal|" +
    "preparation and submission of excess extra proposal if any|" +
    "preparation of npg proposal network planning group|" +
    "preparation of patsc proposal project appraisal technical scrutiny committee|" +
    "preparation of pppac proposal public private partnership appraisal committee|" +
    "preparation of sfc proposal standing finance committee|return of emd|completion certificate|" +
    "return of performance security deposit|return of addl performance security deposit|" +
    "preparation and submission of mpr",
  "Reconnaissance Survey":
    "kick off meeting with client preliminary project site visit|" +
    "exisitng road existing bridges culverts structures inventory|" +
    "walkthrough on proposed new greenfield alignment bypass realignment existing alignment|" +
    "public consulation incl consultation with communities working ngos other stake holders|" +
    "existing bridges culverts structures condition survey",
  "Collection from field / Data Preparation":
    "collection of existing sub grade soil sample testing trial pit investigation|" +
    "identification of black spots black spots audit report|finalised proposed strcuture list",
  "Engineering survey & Investigaions":
    "conducting traffic surveys|classified traffic volume count survey|axle load survey|" +
    "origin destination survey|intersection volume count turning movement survey|speed delay survey|" +
    "exisitng road condition survey nsv survey incl road inventory|" +
    "pavement structural strenth survey fwd test|" +
    "detailed topographic survey on approved alignment deemed to be approved alignment|" +
    "geo technical and sub soil explorations report nos of gt inconsultation with soil project team|" +
    "fixing of boundary pillar for prow marking centre line marking|" +
    "joint measurement survey with dilr officials competent authority",
  "Detailed Design":
    "geometric design of a existing alignment|geometric design for various alignment options|" +
    "final geometric design for various alignment options|" +
    "pavement design analysis with different options|draft plan profile design of highway|" +
    "hydraulic hydrological investigation report|" +
    "final plan profile design of highway inconsultation design dept with prior approval of client|" +
    "preparation of detialed estimate of highway incl final tcs lane configuration|" +
    "preparation of proposed structures gads|preparation of detialed estimate of proposed structures|" +
    "preparation of design based report dbr road and strutuers|" +
    "preparation of misc drawings road furniture plan junction improvement etc|" +
    "preparation of drainage design report|preparation of drainage plan",
  "Report Preparation & Submissions":
    "submission of qap|submission of draft inception report|presentation on inception report|" +
    "submission of final inception report qap|preparation of traffic report|" +
    "submission of draft alignment options report|submission of draft alignment options presetation|" +
    "submission of final alignment report|" +
    "submission of draft feasibility report for alignment recommend by dpr consultant|" +
    "submission of final feasibility report|preparation of estimated cost of land acquisition|" +
    "preparation of strip la plan|submission of draft la i report|submission of final la i report|" +
    "submission of clearance i report|economic and financial analysis report|" +
    "environmental assessment report including environmental management plan emp|" +
    "socio economic impact study initial social assessment preliminary la resettlement plan resettlement action plan rap|" +
    "submission of draft detailed project report on approved alignment|" +
    "submission of final detailed project report|" +
    "preparation of technical schedule a b c d need for sfc|" +
    "submission of draft civil work contract agreement with technical schedule|" +
    "submission of bid documents rfp nit etc|" +
    "submission of bid documents civil work contract agreement incl technical schedule|" +
    "prebid query reply|packgae award to concessionaire contractor|" +
    "valuation of existing properties atteched with the acquistion land|" +
    "preparation of final strip la plan|submission of la ii report|" +
    "submission of final clearance ii report|submission of land award report|" +
    "submission of land possession report",
  "Authority Approval":
    "comments of client on draft inception report qap|approval of final inception report qap|" +
    "approval of alignment comments of client on alignment options report|" +
    "approval of final alignment report|comments of client on draft fs report|" +
    "approval of final feasibility report|comments of client on draft la i report|" +
    "approval of final la i report|comments of client on draft dpr|" +
    "approval of final detailed project report|" +
    "comments of client on draft civil work contract agreement with technical schedule|" +
    "approval of bid documents civil work contract agreement incl technical schedule",
  "Clearances":
    "initial consultation with competent authority|" +
    "submission of clearance proposals protected forest|" +
    "submission of clearance proposals reserved forest|" +
    "submission of clearance proposals fra certificate|" +
    "submission of clearance proposals environment clearance|" +
    "submission of clearance proposals wildlife clearance|" +
    "submission of clearance proposals crz clearance|" +
    "submission of clearance proposals inlandwater clearance|" +
    "submission of clearance proposals railway clearance gad submission|" +
    "submission of clearance proposals irrigation clearance gad submission|" +
    "submission of clearance proposals archeology clearance state protected|" +
    "submission of clearance proposals archeology clearance central protected|" +
    "submission of clearance proposals nhai gad submission|" +
    "submission of clearance proposals state pwd gad submission|" +
    "submission of clearance proposals panchayat gad submission|" +
    "submission of clearance proposals local govt body gad submission|" +
    "submission of clearance proposals r b design circle span 60m|" +
    "submission of clearance proposals nit gad submission span 60m|" +
    "clearance approval protected forest stage 1|clearance approval protected forest stage 2|" +
    "clearance approval reserved forest stage 1|clearance approval reserved forest stage 2|" +
    "clearance approval environment clearance|clearance approval wildlife clearance|" +
    "clearance approval crz clearance|clearance approval inlandwater clearance|" +
    "clearance approval railway clearance gad approval|" +
    "clearance approval irrigation clearance gad approval|" +
    "clearance approval archeology clearance state protected|" +
    "clearance approval archeology clearance central protected|clearance approval nhai gad approval|" +
    "clearance approval state pwd gad approval|clearance approval panchayat gad approval|" +
    "clearance approval local govt body gad approval|clearance approval r b design circle span 60m|" +
    "clearance approval nit gad submission span 60m",
  "Utility":
    "identification of surface utilities field study|" +
    "identification of sub surface utilities field study gpr survey|" +
    "identification of tentative cost of relocation|" +
    "submission of utility shifting proposals to user agency|" +
    "submission of utility relocation utility plan with detailed utility statement|" +
    "submission of utility i report|joint site inspection with competent authority|" +
    "submission of utility shifting estimates quotation with no upgradation certificate|lt lines|" +
    "ht lines|eht lines|water pipeline|sewage line|storm water line|hand pumps|ofc line|" +
    "telephone cable line|gas line|cng line|petrolium line|gantry board|hoarding board|" +
    "approval of utility shifting estimates quotation|" +
    "submission final utility relocation plan with detailed utility statement|" +
    "submission of utility ii report",
  "Land Acquisition":
    "publication of 3a 10a gazette notification|" +
    "preparation of draft 3a 11 notifications eligible for 1 bonus|" +
    "publication of 3a 11 gazette notification|publication of 3d gazette notification|" +
    "award decleration 3g|deposition of compensation amount by govt to cala 3 h|" +
    "disbursement to land owners by cala|receipt of land possession certificate 3 e",
};
const ACTIVITY_HEAD_OF = {};
const ACTIVITY_HEAD_BY_NAME = {};
ACTIVITY_HEADINGS.forEach((h) => {
  (ACTIVITY_HEAD_IDS[h] || "").split(" ").forEach((id) => { if (id) ACTIVITY_HEAD_OF[id] = h; });
  (ACTIVITY_HEAD_NAMES[h] || "").split("|").forEach((n) => { if (n) ACTIVITY_HEAD_BY_NAME[n] = h; });
});
const normName = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
// Last resort for an activity this build has never seen: the group it was filed under, or
// the stage it belongs to. Stage 0 is project management whatever is added to it.
const headByShape = (a) => {
  const g = String((a && a.group) || "");
  if (g === "Utility") return "Utility";
  if (g === "Clearance") return "Clearances";
  if (g === "LA") return "Land Acquisition";
  if (a && a.stage === "s0") return "Project Management";
  return "";
};
const headOf = (a) => (a && (a.head || ACTIVITY_HEAD_OF[a.id]
  || ACTIVITY_HEAD_BY_NAME[normName(a.name)] || headByShape(a))) || "";

const ACT_CATEGORIES = ["Project Management", "Reconnaissance Survey", "Data Collection", "Submission", "Approval"];
const PROJ_STATES = ["In progress", "Completed", "Hold", "Not started"];
const CATEGORIES = ["DPR", "PMC", "Excess"];
const INDIAN_STATES = ["Gujarat", "Maharashtra", "Rajasthan", "Madhya Pradesh", "Kerala", "Tamil Nadu", "Karnataka", "Andhra Pradesh", "Telangana", "Assam", "Nagaland", "Odisha", "Bihar", "Uttar Pradesh", "Punjab", "Haryana", "Goa", "Daman & Diu", "Other"];
const FY = (iso) => {
  if (!iso) return "";
  const y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7));
  const s = m >= 4 ? y : y - 1;
  return `${s}-${String(s + 1).slice(2)}`;
};
const QTR = (iso) => {
  if (!iso) return "";
  const m = Number(iso.slice(5, 7));
  return m >= 4 && m <= 6 ? "Q1" : m >= 7 && m <= 9 ? "Q2" : m >= 10 && m <= 12 ? "Q3" : "Q4";
};
const CLIENTS = ["NHAI", "NHIDCL", "BRO", "R&B", "Panchayat", "UDA", "MoRT&H", "GIDC"];
const DEDUCTIONS = [
  ["it", "Income tax"],
  ["lc", "Labour cess"],
  ["sd", "Security deposit"],
  ["eot", "EOT withheld"],
  ["withheld", "Other withheld"],
  ["recover", "Recovery from bill"],
  ["gstWithheld", "GST withheld"],
];
const STD_DED = { it: 10, lc: 1, gstWithheld: 2 };
const dedTotal = (r) => DEDUCTIONS.reduce((s, [k]) => s + (Number((r || {})[k]) || 0), 0);
const BILL_STATES = ["Not due", "Planning", "Claimed", "Received"];
const BG_WARN_DAYS = 15;
const SECURITIES = [
  ["emd", "EMD", false],
  ["psd", "Performance Security Deposit", true],
  ["apsd", "Additional Performance Security Deposit", true],
];
const SD_TYPES = ["Cash", "BG", "FDR"];
const SD_STATES = ["Pending", "Applied", "Under process", "Received"];

/* Placeholder RFP milestone template. Payment stages and percentages differ in
   every RFP — edit these against the actual agreement before claiming. */
const RFP_TEMPLATE = DATA.billTemplate;

const t = {
  bg: "#EAECE7", panel: "#FFFFFF", ink: "#17241F", ink2: "#4A5A54", ink3: "#7C8A84",
  rule: "#D3D8D0", deep: "#1F4E46", deepSoft: "#E4EDEA",
  amber: "#C98A0E", amberSoft: "#FBF0D8", red: "#B23A2B", redSoft: "#FAE4E0",
  green: "#2E7D5B", greenSoft: "#E2F0E9", blue: "#40607A", blueSoft: "#E5EBF0",
  font: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
};

const STATUS_STYLE = {
  "Not started": { fg: t.ink3, bg: "#F0F1EE" },
  "In progress": { fg: t.blue, bg: t.blueSoft },
  Review: { fg: t.amber, bg: t.amberSoft },
  Compliance: { fg: t.red, bg: t.redSoft },
  Submitted: { fg: t.green, bg: t.greenSoft },
  Approved: { fg: t.green, bg: t.greenSoft },
  "Not applicable": { fg: t.ink3, bg: "#F0F1EE" },
};

/* ---------- dates ---------- */
// the calendar day here, not in UTC — in India the two differ until 5:30 in the morning,
// and a date at midnight is always the day before in UTC
const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const todayISO = () => isoOf(new Date());
const days = (iso) => {
  if (!iso) return null;
  return Math.round((new Date(iso + "T00:00:00") - new Date(todayISO() + "T00:00:00")) / 86400000);
};
const addDays = (iso, n) => {
  if (!iso || n === "" || n === null || isNaN(n)) return "";
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + Number(n));
  return isoOf(d);
};
const diffDays = (a, b) => (a && b ? Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000) : "");
const fmt = (iso) => (iso ? `${iso.slice(8)}/${iso.slice(5, 7)}/${iso.slice(2, 4)}` : "");

/* ---------- legacy projects and the security-deposit return ---------- */
// A legacy project is kept only for its billing and for getting its security deposit back.
// Its checklist, tasks and monthly reports are hidden rather than deleted, so clearing the flag
// brings all of it back untouched. A package follows the project above it, so only the parent
// carries the flag.
const isLegacy = (p, all) => !!(p && (p.legacy
  || (p.parentId && (all || []).some((x) => x.id === p.parentId && x.legacy))));
const sdOf = (p) => (p && p.sdReturn) || {};
const sdReceived = (p) => sdOf(p).status === "Received";
// Ageing runs from the day the return was applied for, and before that from completion.
const sdSince = (p) => sdOf(p).appliedOn || (p && p.actualCompletion) || "";
const sdAge = (p) => { const f = sdSince(p); return f ? diffDays(f, todayISO()) : null; };
const sdTracked = (p) => {
  const s = sdOf(p);
  return !!(Number(s.amount) || s.type || s.status || s.appliedOn || s.receivedOn || s.pendingWith || s.remark);
};
// What the bills say was retained — offered as the figure to claim back. RA claims where they
// exist, otherwise the payment stages, the same basis the rest of the app reads money on.
const sdHeldOf = (p, bills, rabills) =>
  ((rabills || {})[p.id] || []).reduce((s, r) => s + (Number(r.sd) || 0), 0)
  || ((bills || {})[p.id] || []).reduce((s, m) => s + (Number(m.sd) || 0), 0);
// Every project that still has a deposit to get back, with the figure and the ageing.
const sdPendingRows = (projects, bills, rabills) => projects
  .filter((p) => !p.archived && !sdReceived(p))
  .map((p) => ({ p, sd: sdOf(p), held: sdHeldOf(p, bills, rabills), age: sdAge(p) }))
  .filter((r) => sdTracked(r.p) || r.held > 0)
  .map((r) => ({ ...r, amount: Number(r.sd.amount) || r.held }))
  .sort((a, b) => (b.age === null ? -1 : a.age === null ? 1 : b.age - a.age));
// Delay against the date the work was due. The completion date is the date it was submitted.
// Days the task sat in Review, i.e. in the DGM's court — never charged to the employee.
const reviewDays = (r) => {
  let n = Number((r || {}).reviewDays) || 0;
  if (r && r.reviewSince) {
    const open = diffDays(r.reviewSince, todayISO());
    if (open > 0) n += open;
  }
  return n;
};
const netDelay = (r, due, actual) => {
  const d = due || r.due, a = actual || r.actual;
  if (!d || !a) return "";
  return diffDays(d, a) - reviewDays(r);
};
// How much of a stage is marked Planning, as a share of that stage's own percentage.
const planPctOf = (stage, itemPct, claimedPct) => {
  const open = Math.max(0, itemPct - claimedPct);
  const s = stage || {};
  if (s.planPct !== "" && s.planPct !== undefined && s.planPct !== null) return Math.min(open, Number(s.planPct) || 0);
  return s.state === "Planning" ? open : 0;
};
// Planning value across a catalogue — used for RFP stages and excess stages alike.
const planningValue = (p, catalog, raList, kind) => (catalog || [])
  .filter((m) => (kind ? m.kind === kind : true))
  .reduce((sum2, m) => {
    const itemPct = Number(m.pct) || 0;
    if (!itemPct) return sum2;
    const cs = claimStateOf(p, catalog, raList, m.id);
    const plan = planPctOf(m.src, itemPct, cs.claimed);
    return sum2 + (m.base * plan) / itemPct;
  }, 0);
const scoreDelay = (d) => (d >= 10 ? 1 : d >= 7 ? 2 : d >= 4 ? 3 : d >= 1 ? 4 : 5);
// a whole name in free text, so "Harsh" does not match "Harshad"
const hasName = (text, name) => ` ${String(text || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")} `
  .includes(` ${String(name).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `);
const DONE = (s) => s === "Submitted" || s === "Approved";
const isOpen = (s) => !DONE(s) && s !== "Not applicable";
const monthKey = (d) => isoOf(d).slice(0, 7);
const monthLabel = (mk) => {
  const [y, m] = mk.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
};
const lastMonths = (n) => {
  const out = [];
  const d = new Date();
  d.setDate(1);
  for (let i = 0; i < n; i++) { out.unshift(monthKey(d)); d.setMonth(d.getMonth() - 1); }
  return out;
};
const eotList = (p) => p.eots || [];
const eotApproved = (p) => eotList(p).filter((e) => e.approvedOn);
const eotPending = (p) => eotList(p).filter((e) => e.appliedOn && !e.approvedOn);
const baseCompletion = (p) => (p.loa && p.duration ? addDays(p.loa, Number(p.duration)) : "");
const completionOf = (p) => {
  let d = baseCompletion(p);
  if (!d) return "";
  eotApproved(p).forEach((e) => {
    if (e.newDate) { if (e.newDate > d) d = e.newDate; }
    else if (e.days) d = addDays(d, Number(e.days));
  });
  return d;
};
const bidPct = (p) => {
  const tc = Number(p.tenderCost) || 0, cf = Number(p.contractValue) || 0;
  if (!tc || !cf) return null;
  return ((cf - tc) / tc) * 100;
};
const money = (n) => (n || n === 0 ? "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 }) : "—");

/* ---------- storage ---------- */
const K = {
  lib: "dpr:v4:library", projects: "dpr:v4:projects", team: "dpr:v4:team",
  former: "dpr:v4:former", profiles: "dpr:v4:profiles", expenses: "dpr:v4:expenses", rabills: "dpr:v4:rabills", meetings: "dpr:v4:meetings", assign: "dpr:v4:assign", bills: "dpr:v4:bills", mpr: "dpr:v4:mpr", letters: "dpr:v4:letters",
};
// The documents an employee's page uses. The server refuses it the rest.
const EMP_READS = ["lib", "projects", "team", "former", "profiles", "assign", "meetings", "expenses"];
const EMP_SAVES = ["assign", "meetings", "expenses", "profiles"];
// The reminder opens once a day for each person on each computer.
const seenKey = (account) => `sankalp:reminder:${account.id}`;
const seenToday = (account) => { try { return localStorage.getItem(seenKey(account)) === todayISO(); } catch { return false; } };
const markSeen = (account) => { try { localStorage.setItem(seenKey(account), todayISO()); } catch { /* it opens again, no harm */ } };
const REFRESH_MS = 20000;

function suggestOwner(name) {
  const n = name.toLowerCase();
  for (const [kw, who] of DATA.rules) if (n.includes(kw)) return who;
  return "";
}
const pkgsOf = (all, id) => all.filter((x) => x.parentId === id);
const isPkg = (p) => !!p.parentId;
const billsSeparately = (p) => !isPkg(p) || p.billMode === "separate";
const billHost = (p, all) => (billsSeparately(p) ? p : all.find((x) => x.id === p.parentId) || p);
const pName = (p) => (!p ? "" : p.folder ? `${p.folder}. ${p.name}` : p.name);
const pLabel = (p, all) => {
  if (!p) return "";
  if (!p.parentId) return pName(p);
  const par = (all || []).find((x) => x.id === p.parentId);
  return par ? `${pName(par)} › ${p.name}` : pName(p);
};
const treeOrder = (all) => {
  const out = [];
  all.filter((p) => !p.parentId).forEach((p) => { out.push(p); pkgsOf(all, p.id).forEach((k) => out.push(k)); });
  all.filter((p) => p.parentId && !all.some((x) => x.id === p.parentId)).forEach((p) => out.push(p));
  return out;
};
const hasKids = (tasks, id) => tasks.some((x) => x.parent === id);
const extrasOf = (p) => (p && p.extras) || [];
const tasksFor = (lib, p) => [...lib.tasks, ...extrasOf(p)];
const uid = (p) => p + Math.random().toString(36).slice(2, 8);

/* ---------- primitives ---------- */
const inputStyle = {
  width: "100%", boxSizing: "border-box", font: `13px ${t.font}`, color: t.ink,
  padding: "6px 8px", border: `1px solid ${t.rule}`, borderRadius: 3, background: "#fff",
};
const sm = { ...inputStyle, padding: "4px 6px", fontSize: 12 };
const btn = { border: `1px solid ${t.rule}`, background: "#fff", borderRadius: 3, fontSize: 12, padding: "5px 10px", cursor: "pointer", color: t.ink };
const btnPrimary = { ...btn, background: t.deep, color: "#fff", border: "none", padding: "7px 14px", fontSize: 13 };

// The heading an activity belongs to. Blank falls back to the sheet's own bifurcation, so a
// library that predates this still reads correctly without being migrated.
function HeadPicker({ a, onChange }) {
  const v = headOf(a);
  return (
    <select value={v} onChange={(e) => onChange(e.target.value)}
      style={{ ...sm, color: v ? t.ink : t.ink3, background: a.head ? "#FFFDF4" : "#fff" }}
      title={a.head ? "Changed from the sheet's heading" : "From the activity checklist sheet"}>
      <option value="">— no heading</option>
      {ACTIVITY_HEADINGS.map((c) => <option key={c} value={c}>{c}</option>)}
    </select>
  );
}

function ClientPicker({ value, onChange, style }) {
  const known = CLIENTS.includes(value);
  const [other, setOther] = useState(!known && !!value);
  const pick = (v) => {
    if (v === "__other") { setOther(true); onChange(""); }
    else { setOther(false); onChange(v); }
  };
  return (
    <div>
      <select value={other ? "__other" : value || ""} onChange={(e) => pick(e.target.value)} style={style || sm}>
        <option value="">Client…</option>
        {CLIENTS.map((c) => <option key={c} value={c}>{c}</option>)}
        <option value="__other">Other…</option>
      </select>
      {other && (
        <input autoFocus value={value || ""} placeholder="Type client name" onChange={(e) => onChange(e.target.value)} style={{ ...(style || sm), marginTop: 3 }} />
      )}
    </div>
  );
}
function ConfirmButton({ label = "Delete", confirmLabel = "Tap again to confirm", onConfirm, style: extra, title }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(id);
  }, [armed]);
  return (
    <button
      title={title}
      onClick={() => { if (armed) { setArmed(false); onConfirm(); } else setArmed(true); }}
      style={{ ...btn, color: armed ? "#fff" : t.red, background: armed ? t.red : "#fff", border: armed ? "none" : `1px solid ${t.rule}`, fontWeight: armed ? 700 : 400, ...(extra || {}) }}>
      {armed ? confirmLabel : label}
    </button>
  );
}
function ClaimBreakdown({ itemPct, claimed, received, stage, onPlan }) {
  const pct = (v) => `${Number(v.toFixed(2))}%`;
  const open = Math.max(0, itemPct - claimed);
  const plan = planPctOf(stage, itemPct, claimed);
  const notDue = Math.max(0, open - plan);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {received > 0.001 ? <Pill fg={t.green} bg={t.greenSoft}>Received {pct(received)}</Pill> : null}
      {claimed - received > 0.001 ? <Pill fg={t.blue} bg={t.blueSoft}>Claimed {pct(claimed - received)}</Pill> : null}
      {open > 0.001 && (
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <span style={{ fontSize: 10.5, color: t.amber, fontWeight: 600 }}>Planning</span>
          <input type="number" step="0.01" value={(stage || {}).planPct ?? ""} placeholder={String(Number(plan.toFixed(2)))}
            onChange={(e) => {
              const v = e.target.value;
              onPlan(v === "" ? { planPct: "" } : { planPct: String(Math.min(Number(v) || 0, open)), state: Number(v) > 0 ? "Planning" : (stage || {}).state });
            }}
            style={{ ...sm, width: 56, padding: "2px 4px", textAlign: "center", fontSize: 11 }} />
          <span style={{ fontSize: 10.5, color: t.ink3 }}>%</span>
        </div>
      )}
      {notDue > 0.001 ? <Pill fg={t.ink3} bg="#F0F1EE">Not due {pct(notDue)}</Pill> : null}
    </div>
  );
}
function Pill({ children, fg, bg, title }) {
  return <span title={title} style={{ display: "inline-block", padding: "2px 8px", borderRadius: 3, fontSize: 11, fontWeight: 600, color: fg, background: bg, whiteSpace: "nowrap" }}>{children}</span>;
}
function DueTag({ iso, status }) {
  if (!iso || !isOpen(status)) return null;
  const d = days(iso);
  if (d === null) return null;
  if (d < 0) return <Pill fg={t.red} bg={t.redSoft}>{Math.abs(d)}d overdue</Pill>;
  if (d === 0) return <Pill fg={t.amber} bg={t.amberSoft}>due today</Pill>;
  if (d <= 7) return <Pill fg={t.amber} bg={t.amberSoft}>{d}d left</Pill>;
  return <Pill fg={t.ink3} bg="#F0F1EE">{d}d left</Pill>;
}
function Panel({ title, note, accent, children, right }) {
  return (
    <section style={{ background: t.panel, border: `1px solid ${t.rule}`, borderRadius: 4, padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: note ? 4 : 10, flexWrap: "wrap" }}>
        <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: accent || t.ink }}>{title}</h2>
        <div style={{ marginLeft: "auto" }}>{right}</div>
      </div>
      {note && <p style={{ margin: "0 0 12px", fontSize: 12, color: t.ink3, maxWidth: 700 }}>{note}</p>}
      {children}
    </section>
  );
}
function Modal({ title, onClose, children, width = 720 }) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(23,36,31,.45)", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "40px 16px", zIndex: 50, overflowY: "auto" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 5, width: "100%", maxWidth: width, boxShadow: "0 18px 50px rgba(0,0,0,.25)" }}>
        <div style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderBottom: `1px solid ${t.rule}` }}>
          <h3 style={{ margin: 0, fontSize: 15 }}>{title}</h3>
          <button onClick={onClose} style={{ marginLeft: "auto", border: "none", background: "none", fontSize: 20, lineHeight: 1, cursor: "pointer", color: t.ink3 }}>×</button>
        </div>
        <div style={{ padding: 16 }}>{children}</div>
      </div>
    </div>
  );
}

/* ---------- stage rail ---------- */
function StageRail({ stages, counts, onClick }) {
  const all = [...stages, { id: "extra", no: "9", name: "Excess and extra activities" }];
  return (
    <div style={{ display: "flex", gap: 2, height: 26 }}>
      {all.map((s) => {
        const c = counts[s.id] || { total: 0, done: 0, open: 0, late: 0 };
        const pct = c.total ? c.done / c.total : 0;
        return (
          <button key={s.id} onClick={() => onClick && onClick(s.id)} title={`${s.no} · ${s.name}\n${c.done}/${c.total} closed${c.late ? ` · ${c.late} overdue` : ""}`}
            style={{ flex: 1, position: "relative", border: "none", borderTop: `2px solid ${c.late ? t.red : "transparent"}`, padding: 0, cursor: "pointer", background: "#E7E9E4", overflow: "hidden", borderRadius: 2 }}>
            <div style={{ position: "absolute", inset: 0, width: `${pct * 100}%`, background: pct === 1 ? t.green : t.deep, opacity: pct === 1 ? 0.85 : 0.55 }} />
            <span style={{ position: "relative", fontSize: 10, fontWeight: 700, color: pct > 0.5 ? "#fff" : c.total ? t.ink2 : t.ink3 }}>{s.no}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================ */
class Boundary extends React.Component {
  constructor(props) { super(props); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err, info) { console.error("DPR Control crashed", err, info); }
  render() {
    if (this.state.err) {
      return (
        <div style={{ font: `13px ${t.font}`, padding: 20, color: t.ink, background: t.bg, minHeight: "100vh" }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 16, color: t.red }}>Something in the app failed to load</h2>
          <p style={{ fontSize: 13, color: t.ink2, maxWidth: 600 }}>Copy the message below and send it back in the chat — it names the exact line at fault.</p>
          <pre style={{ background: "#fff", border: `1px solid ${t.rule}`, borderRadius: 4, padding: 12, fontSize: 12, whiteSpace: "pre-wrap", overflowX: "auto" }}>
            {String(this.state.err && this.state.err.stack ? this.state.err.stack : this.state.err)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function DprApp({ account, onSignOut }) {
  return <Boundary><Main account={account} onSignOut={onSignOut} /></Boundary>;
}

function Main({ account, onSignOut }) {
  const [ready, setReady] = useState(false);
  let [view, setView] = useState("dashboard");
  const [lib, setLib] = useState({ stages: [], tasks: [] });
  const [projects, setProjects] = useState([]);
  const [team, setTeam] = useState([]);
  const [former, setFormer] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [expenses, setExpenses] = useState([]);
  const [letters, setLetters] = useState({});
  const [assign, setAssign] = useState({});
  const [bills, setBills] = useState({});
  const [rabills, setRabills] = useState({});
  const [meetings, setMeetings] = useState({});
  const [mpr, setMpr] = useState({});
  const [activeProject, setActiveProject] = useState(null);
  const [openStage, setOpenStage] = useState(null);
  const [alertOpen, setAlertOpen] = useState(false);
  const [letterFocus, setLetterFocus] = useState(null);
  const [lettersWaiting, setLettersWaiting] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [tries, setTries] = useState(0);
  const [saving, setSaving] = useState("");        // "", "saving" or what went wrong
  const isEmployee = account.role === "EMPLOYEE";

  // Which piece of state each document is kept in.
  const setters = {
    lib: setLib, projects: setProjects, team: setTeam, former: setFormer, profiles: setProfiles, expenses: setExpenses,
    rabills: setRabills, meetings: setMeetings, assign: setAssign, bills: setBills, mpr: setMpr, letters: setLetters,
  };
  const store = useRef(null);
  if (!store.current) {
    const nameOf = Object.fromEntries(Object.entries(K).map(([name, key]) => [key, name]));
    store.current = createStorage({
      api,
      // Committed at once, so nothing is saved from a state that lacks it.
      onRemote: (key, apply) => flushSync(() => setters[nameOf[key]]((cur) => apply(cur) ?? cur)),
    });
  }
  const current = useRef({});
  current.current = { lib, projects, team, former, profiles, expenses, rabills, meetings, assign, bills, mpr, letters };
  const saves = isEmployee ? EMP_SAVES : Object.keys(setters);
  const saveAll = async () => {
    if (!ready) return;
    const done = await Promise.allSettled(saves.map((name) => store.current.set(K[name], current.current[name])));
    const bad = done.find((r) => r.status === "rejected");
    setSaving(bad ? `Not saved yet: ${bad.reason.message}` : "");
    return !bad;
  };
  const saveRef = useRef(saveAll);
  saveRef.current = saveAll;
  const refresh = () => store.current.refresh();

  useEffect(() => {
    const loadKey = async (key, fb) => {
      if (isEmployee && !EMP_READS.some((name) => K[name] === key)) return fb;
      return (await store.current.get(key)) ?? fb;
    };
    (async () => {
      setLoadError("");
      const [l, p, tm, a, b, mp, fm, rb, mt, pf, ex, lt] = await Promise.all([
        loadKey(K.lib, null), loadKey(K.projects, null), loadKey(K.team, null),
        loadKey(K.assign, {}), loadKey(K.bills, {}), loadKey(K.mpr, {}), loadKey(K.former, []), loadKey(K.rabills, {}), loadKey(K.meetings, {}), loadKey(K.profiles, {}),
        loadKey(K.expenses, []), loadKey(K.letters, {}),
      ]);
      setLib(l || { stages: DATA.stages, tasks: DATA.tasks });
      setProjects(p || DATA.projects);
      setTeam(tm || DATA.team);
      setAssign(a || {});
      setBills(b || {});
      setMpr(mp || {});
      setFormer(fm || []);
      setRabills(rb || {});
      setMeetings(mt || {});
      setProfiles(pf || {});
      setExpenses(ex || []);
      setLetters(lt || {});
      setOpenStage((l || DATA).stages[0].id);
      setReady(true);
      if (!seenToday(account)) setTimeout(() => setAlertOpen(true), 400);
    })().catch((e) => setLoadError(e.message || "The server did not answer"));
  }, [tries]);

  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => saveRef.current(), 500);
    return () => clearTimeout(id);
  }, [lib, projects, team, assign, bills, mpr, former, rabills, meetings, profiles, expenses, letters, ready]);

  // Bring in what others have saved, try again whatever could not be sent, and
  // send the last half-second of typing when the page is left.
  useEffect(() => {
    if (!ready) return undefined;
    let busy = false;
    const sync = async () => {
      if (busy || document.visibilityState === "hidden") return;
      busy = true;
      try { await saveRef.current(); await store.current.refresh(); } catch { /* the next round tries again */ } finally { busy = false; }
    };
    const leaving = () => { if (document.visibilityState === "hidden") saveRef.current(); else sync(); };
    const id = setInterval(sync, REFRESH_MS);
    window.addEventListener("focus", sync);
    window.addEventListener("pagehide", leaving);
    document.addEventListener("visibilitychange", leaving);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", sync);
      window.removeEventListener("pagehide", leaving);
      document.removeEventListener("visibilitychange", leaving);
    };
  }, [ready]);

  // Everybody with a login belongs in the team list, or their profile and their
  // tasks are kept under a name the office never sees.
  useEffect(() => {
    if (!ready || isEmployee) return;
    people.logins().then(({ users }) => {
      const names = users.filter((u) => u.role === "EMPLOYEE" && u.active).map((u) => u.name);
      setTeam((tm) => {
        const left = current.current.former;
        const add = names.filter((n) => !tm.includes(n) && !left.includes(n));
        return add.length ? [...tm, ...add] : tm;
      });
    }).catch(() => {});
  }, [ready]);

  const live = useMemo(() => treeOrder(projects.filter((p) => !p.archived)), [projects]);
  // The working tabs see only the projects still being produced; legacy ones are left to the
  // billing tabs. Nothing is removed from storage, so clearing the flag restores the project.
  const active = useMemo(() => live.filter((x) => !isLegacy(x, projects)), [live, projects]);
  const legacyList = useMemo(() => live.filter((x) => isLegacy(x, projects)), [live, projects]);

  // Drafting an excess proposal puts activity 0.7 in progress on that project.
  useEffect(() => {
    if (!ready) return;
    const task = lib.tasks.find((x) => /Excess \/ Extra Proposal/i.test(x.name));
    if (!task) return;
    setAssign((m) => {
      let touched = false;
      const out = { ...m };
      projects.filter((p) => !p.archived && !isLegacy(p, projects)).forEach((p) => {
        if (!(p.excess || []).some((x) => x.state === "Proposal under preparation")) return;
        const key = `${p.id}|${task.id}`;
        const cur = out[key] || {};
        if (cur.status && cur.status !== "Not started") return;
        out[key] = { ...cur, status: "In progress", given: cur.given || todayISO(), owner: cur.owner || task.owner || "" };
        touched = true;
      });
      return touched ? out : m;
    });
  }, [ready, projects, lib]);

  // The monthly progress report is raised automatically at the start of each month.
  useEffect(() => {
    if (!ready) return;
    const mprTask = lib.tasks.find((x) => x.mpr);
    if (!mprTask) return;
    const first = todayISO().slice(0, 8) + "01";
    const due = `${first.slice(0, 8)}${String(MPR_DUE_DAY).padStart(2, "0")}`;
    const closing = [];
    setAssign((m) => {
      let touched = false;
      const out = { ...m };
      projects.filter((p) => !p.archived && !isLegacy(p, projects)).forEach((p) => {
        const key = `${p.id}|${mprTask.id}`;
        const cur = out[key] || {};
        if (cur.given === first) return;
        const hist = cur.given && cur.actual
          ? [...(cur.history || []), { on: todayISO(), status: cur.status || "Not started", actual: cur.actual, due: cur.due || "", remarks: cur.remarks || "", by: cur.owner || "" }]
          : cur.history || [];
        // preserve the month that is closing in the monthly register before reallotting
        if (cur.given && cur.actual) {
          const mk = cur.given.slice(0, 7);
          closing.push([`${p.id}|${mk}`, { submitted: cur.actual, owner: cur.owner || "", remarks: cur.remarks || "" }]);
        }
        out[key] = {
          ...cur, history: hist,
          owner: cur.owner || p.mprOwner || mprTask.owner || suggestOwner(mprTask.name) || "",
          status: "In progress", given: first, days: MPR_DUE_DAY - 1, due, actual: "", remarks: "",
        };
        touched = true;
      });
      return touched ? out : m;
    });
    if (closing.length) {
      setMpr((m) => {
        const out = { ...m };
        closing.forEach(([k, v]) => { out[k] = { ...(out[k] || {}), ...v }; });
        return out;
      });
    }
  }, [ready, projects, lib]);

  // strip anything that came from the original spreadsheet import, keeping the user's own rows
  const onClearSeed = () => {
    const seededStage = (id) => /^m_p\d+_\d+$/.test(String(id));
    const seededExcess = (id) => /^x_\d+_[rp]$/.test(String(id));
    let stages = 0, items = 0;
    setBills((m) => {
      const out = {};
      Object.entries(m).forEach(([k, arr]) => {
        const keep = (arr || []).filter((x) => !seededStage(x.id));
        stages += (arr || []).length - keep.length;
        if (keep.length) out[k] = keep;
      });
      return out;
    });
    setProjects((ps) => ps.map((p) => {
      const keep = (p.excess || []).filter((x) => !seededExcess(x.id));
      items += (p.excess || []).length - keep.length;
      return keep.length === (p.excess || []).length ? p : { ...p, excess: keep };
    }));
    return `Removed ${stages} pre-loaded payment stages and ${items} excess entries.`;
  };

  // Changes to who a person is reach their login, letters and documents together, so the
  // server makes them. What is typed here goes first, and the result is fetched back.
  const changePerson = async (change) => {
    if (await saveAll() === false) throw new Error("Your last change is not saved yet — wait a moment and try again");
    const result = await change();
    await refresh();
    return result;
  };
  const sortedTeam = useMemo(() => [...team].sort((a, b) => a.localeCompare(b)), [team]);
  const parents = useMemo(() => lib.tasks.filter((x) => !x.parent), [lib]);
  const kids = (id) => lib.tasks.filter((x) => x.parent === id);

  const ax = (pid, tid) => assign[`${pid}|${tid}`] || {};
  const setAx = (pid, tid, patch) =>
    setAssign((m) => {
      const key = `${pid}|${tid}`;
      const cur = m[key] || {};
      let next = { ...cur, ...patch };
      if (patch.status && patch.status !== (cur.status || "Not started")) {
        const was = cur.status || "Not started";
        const marks = ["Submitted", "Approved"];
        const who = (patch.owner !== undefined ? patch.owner : cur.owner) || "";
        // review clock: starts when it goes to the DGM, stops when it comes back
        if (patch.status === "Review" && was !== "Review") next.reviewSince = todayISO();
        if (was === "Review" && patch.status !== "Review") {
          const spent = cur.reviewSince ? Math.max(0, diffDays(cur.reviewSince, todayISO())) : 0;
          next.reviewDays = (Number(cur.reviewDays) || 0) + spent;
          next.reviewSince = "";
        }
        if (["Review", "Compliance"].includes(patch.status) || ["Review", "Compliance"].includes(was)) {
          next.history = [...(cur.history || []), { on: todayISO(), status: patch.status, from: was, by: who }];
        }
        if (marks.includes(was) || marks.includes(patch.status)) {
          const prevBy = [...(cur.history || [])].reverse().find((h) => h.status === "Submitted" || h.status === "Approved");
          const entry = {
            on: todayISO(),
            status: marks.includes(patch.status) ? patch.status : "Reopened",
            prevBy: marks.includes(patch.status) ? "" : (prevBy ? prevBy.by || "" : cur.owner || ""),
            actual: marks.includes(patch.status) ? (next.actual || todayISO()) : cur.actual || "",
            due: cur.due || "",
            remarks: cur.remarks || "",
            by: who,
          };
          next = { ...next, history: [...(cur.history || []), entry] };
          if (marks.includes(patch.status) && !patch.actual && !cur.actual) next.actual = todayISO();
        }
      }
      return { ...m, [key]: next };
    });

  const countsFor = (pid) => {
    const out = {};
    lib.stages.forEach((s) => (out[s.id] = { total: 0, done: 0, open: 0, late: 0 }));
    const proj = projects.find((x) => x.id === pid);
    out.extra = { total: 0, done: 0, open: 0, late: 0 };
    const pool = tasksFor(lib, proj);
    pool.forEach((a) => {
      if (hasKids(pool, a.id)) return;
      const r = ax(pid, a.id);
      const st = r.status || "Not started";
      if (st === "Not applicable") return;
      const c = a.stage === "extra" ? out.extra : out[a.stage]; if (!c) return;
      c.total++;
      if (DONE(st)) c.done++;
      else { c.open++; if (r.due && days(r.due) < 0) c.late++; }
    });
    return out;
  };

  const allTasks = useMemo(() => {
    const byId = {}; lib.tasks.forEach((x) => (byId[x.id] = x)); projects.forEach((p) => extrasOf(p).forEach((x) => (byId[x.id] = x)));
    const rows = [];
    active.forEach((p) => {
      const pool = tasksFor(lib, p);
      pool.forEach((a) => {
        if (hasKids(pool, a.id)) return;
        const r = ax(p.id, a.id);
        if (!r.status && !r.owner && !r.due && !r.remarks) return;
        rows.push({ ...r, project: p, act: a, status: r.status || "Not started", parentName: a.parent && byId[a.parent] ? byId[a.parent].name : "" });
      });
    });
    return rows;
  }, [assign, projects, lib, active]);

  const bgAlerts = useMemo(() => {
    const out = [];
    live.forEach((p) => {
      SECURITIES.forEach(([k, label, renewable]) => {
        const cur = bgActive(bgItems((p.bg || {})[k]));
        if (!cur) return;
        const d = days(cur.valid);
        if (d !== null && d <= BG_WARN_DAYS) out.push({ project: p, label, valid: cur.valid, d, bank: cur.bank, no: cur.no, renewable });
      });
    });
    return out.sort((a, b) => a.d - b.d);
  }, [projects]);
  const eotAlerts = useMemo(() => live.map((p) => {
    if (p.actualCompletion) return null;
    const comp = completionOf(p);
    if (!comp) return null;
    const d = days(comp);
    if (d > 15) return null;
    const pend = eotPending(p);
    return { project: p, comp, d, pending: pend.length ? pend[pend.length - 1] : null, granted: eotApproved(p).length };
  }).filter(Boolean).sort((a, b) => a.d - b.d), [projects]);
  const letterAlerts = useMemo(() => {
    const out = [];
    live.forEach((p) => ((letters || {})[p.id] || []).forEach((l) => {
      if (letterOpen(l)) out.push({ project: p, l });
    }));
    return out;
  }, [letters, projects]);
  const momAlerts = useMemo(() => {
    const out = [];
    live.forEach((p) => (meetings[p.id] || []).forEach((m) => {
      if (m.momSubmitted) return;
      const d = m.date ? days(m.date) : null;
      if (d === null) return;
      out.push({ project: p, m, age: -d });
    }));
    return out.sort((a, b) => b.age - a.age);
  }, [meetings, projects]);
  const claimAlerts = useMemo(() => {
    const out = [];
    live.forEach((p) => {
      const raised = new Set();
      ((rabills || {})[p.id] || []).forEach((r) => raLines(r).forEach((ln) => ln.itemId && raised.add(ln.itemId)));
      (bills[p.id] || []).forEach((m) => {
        if (m.state === "Claimed" || m.state === "Received" || raised.has(m.id)) return;
        const linked = m.linked || [];
        if (!linked.length) return;
        if (linked.every((tid) => DONE((assign[`${p.id}|${tid}`] || {}).status || ""))) {
          out.push({ kind: "RA bill", project: p, what: m.name || "payment stage", amount: (m.amt ? Number(m.amt) : ((Number(p.contractValue) || 0) * (Number(m.pct) || 0)) / 100) });
        }
      });
      (p.excess || []).forEach((x) => {
        if (x.state === "Approved") out.push({ kind: "Excess", project: p, what: x.desc || "excess item", amount: Number(x.approvedAmt) || Number(x.amount) || 0 });
        (x.payStages || []).forEach((s) => {
          if (s.state === "Claimed" || s.state === "Received") return;
          const linked = s.linked || [];
          if (raised.has(s.id)) return;
          if (linked.length && linked.every((tid) => DONE((assign[`${p.id}|${tid}`] || {}).status || ""))) {
            out.push({ kind: "Excess bill", project: p, what: s.name || "excess stage", amount: s.amount ? Number(s.amount) : (((Number(x.approvedAmt) || Number(x.amount) || 0) * (Number(s.pct) || 0)) / 100) });
          }
        });
      });
      // EOT granted and money was withheld against it
      const eotHeld = ((rabills || {})[p.id] || []).reduce((s, r) => s + (Number(r.eot) || 0), 0);
      if (eotHeld && (p.eots || []).some((e) => e.approvedOn)) {
        out.push({ kind: "EOT withheld", project: p, what: "EOT granted — claim the withheld amount", amount: eotHeld });
      }
      // security deposit, one year after actual completion
      if (p.actualCompletion) {
        const due = addDays(p.actualCompletion, 365);
        const sdHeld = ((rabills || {})[p.id] || []).reduce((s, r) => s + (Number(r.sd) || 0), 0);
        if (sdHeld && days(due) <= 0) out.push({ kind: "Security deposit", project: p, what: `one year since completion on ${fmt(p.actualCompletion)}`, amount: sdHeld });
      }
    });
    return out;
  }, [projects, bills, rabills, assign]);
  // an employee is reminded of their own work, not of the whole office's
  const mineOnly = isEmployee ? allTasks.filter((r) => r.owner === account.name) : allTasks;
  const overdue = mineOnly.filter((r) => isOpen(r.status) && r.due && days(r.due) < 0);
  const soon = mineOnly.filter((r) => isOpen(r.status) && r.due && days(r.due) >= 0 && days(r.due) <= 7);

  if (loadError) {
    return (
      <div style={{ font: `14px ${t.font}`, color: t.ink, padding: 40 }}>
        <p style={{ marginTop: 0 }}>Your projects could not be loaded: {loadError}. Nothing has been changed.</p>
        <button style={btnPrimary} onClick={() => setTries(tries + 1)}>Try again</button>
      </div>
    );
  }
  if (!ready) return <div style={{ font: `14px ${t.font}`, color: t.ink3, padding: 40 }}>Loading your projects…</div>;

  // The server decides who this is; the app no longer keeps its own accounts.
  const isEmp = account.role === "EMPLOYEE";
  const user = { name: account.name, role: isEmp ? "employee" : "dgm" };

  const empTabs = [
    ["mytasks", "My tasks"], ["myletters", lettersWaiting ? `My letters (${lettersWaiting})` : "My letters"], ["visits", "Visits & meetings"], ["expenses", "Expenses"], ["me", "My profile"],
  ];
  const dgmTabs = [
    ["dashboard", "All projects"], ["project", "Stage checklist"], ["tasks", "Task follow-up"],
    ["mpr", "Monthly reports"], ["visits", "Visits & meetings"],
    ["bills", "Schedule & securities"], ["ra", "RA bill claims"],
    ["finance", "Bill summary"], ["statement", "EOT & excess"],
    ["letters", "Letters"], ["expenses", "Expenses"], ["setup", "Setup"],
  ];
  const tabs = isEmp ? empTabs : dgmTabs;
  // Falling back keeps a stale view — one left over from a tab that no longer exists — from
  // rendering nothing at all.
  if (!tabs.some(([k]) => k === view)) view = isEmp ? "mytasks" : "dashboard";

  return (
    <div style={{ font: `14px ${t.font}`, color: t.ink, background: t.bg, minHeight: "100vh" }}>
      <div style={{ background: t.deep, color: "#fff", padding: "12px 22px 0" }}>
        <div style={{ maxWidth: 1500, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16, flexWrap: "wrap" }}>
            <div style={{ fontSize: 17, fontWeight: 700 }}>DPR Control</div>
            <div style={{ fontSize: 12, opacity: 0.75 }}>{live.length} live projects</div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>
              <button onClick={() => setAlertOpen(true)} style={{ background: overdue.length || (!isEmp && (bgAlerts.length || eotAlerts.length || momAlerts.length || letterAlerts.length)) ? t.red : "rgba(255,255,255,.14)", color: "#fff", border: "none", padding: "5px 12px", borderRadius: 3, fontSize: 12, cursor: "pointer", fontWeight: 600 }}>
                {overdue.length} overdue · {soon.length} due soon{!isEmp && <>{bgAlerts.length ? ` · ${bgAlerts.length} BG expiring` : ""}{eotAlerts.length ? ` · ${eotAlerts.length} EOT` : ""}{momAlerts.length ? ` · ${momAlerts.length} MOM` : ""}{letterAlerts.length ? ` · ${letterAlerts.length} to reply` : ""}{claimAlerts.length ? ` · ${claimAlerts.length} to bill` : ""}</>}
              </button>
              <span style={{ fontSize: 12, opacity: 0.85 }}>{user.name}{isEmp ? "" : " · DGM"}</span>
              <button onClick={async () => { await saveAll(); onSignOut(); }}
                style={{ background: "rgba(255,255,255,.14)", color: "#fff", border: "none", padding: "5px 12px", borderRadius: 3, fontSize: 12, cursor: "pointer" }}>Sign out</button>
              {!isEmp && <button onClick={() => exportAll({ lib, projects, team, assign, bills, mpr, former, rabills, meetings, profiles, expenses, letters })} style={{ background: "rgba(255,255,255,.14)", color: "#fff", border: "none", padding: "5px 12px", borderRadius: 3, fontSize: 12, cursor: "pointer" }}>Back up</button>}
            </div>
          </div>
          <div style={{ display: "flex", gap: 2, marginTop: 12, flexWrap: "wrap" }}>
            {tabs.map(([k, label]) => (
              <button key={k} onClick={() => setView(k)} style={{ border: "none", cursor: "pointer", padding: "8px 14px", fontSize: 13, fontWeight: view === k ? 700 : 500, color: view === k ? t.deep : "rgba(255,255,255,.8)", background: view === k ? t.bg : "transparent", borderRadius: "4px 4px 0 0" }}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: "18px 22px 60px", maxWidth: 1500, margin: "0 auto" }}>
        {saving && (
          <div role="alert" style={{ background: t.redSoft, color: t.red, border: `1px solid ${t.rule}`, borderRadius: 4, padding: "8px 12px", fontSize: 13, marginBottom: 12, display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ flex: 1 }}>{saving}. Keep this page open — it will try again by itself.</span>
            <button style={btn} onClick={() => saveAll()}>Try now</button>
          </div>
        )}
        {isEmp && view !== "myletters" && <MyLettersNotice onCount={setLettersWaiting} onOpen={() => setView("myletters")} show={view === "mytasks"} />}
        {view === "dashboard" && !isEmp && <PendingLetters repliesOnly onOpen={(f) => { setLetterFocus(f); setView("letters"); }} />}
        {view === "dashboard" && <Dashboard stages={lib.stages} bills={bills} rabills={rabills} running={allTasks.filter((r) => r.status === "In progress")} projects={active} legacyList={legacyList} countsFor={countsFor} overdue={overdue} soon={soon} onOpen={(p) => { setActiveProject(p.id); setView("project"); }} />}
        {view === "project" && <ProjectView {...{ lib, parents, kids, projects: active, setProjects, bills, activeProject, setActiveProject, openStage, setOpenStage, ax, setAx, team: sortedTeam, countsFor }} />}
        {view === "tasks" && <TaskBoard rows={allTasks} team={sortedTeam} projects={active} setAx={setAx} />}
        {view === "mpr" && <MprView projects={active} mpr={mpr} setMpr={setMpr} team={sortedTeam} setProjects={setProjects} lib={lib} assign={assign} setAx={setAx} />}
        {view === "statement" && <Statement projects={live} bills={bills} rabills={rabills} focus={activeProject} setFocus={setActiveProject} />}
        {view === "finance" && <Finance projects={projects} setProjects={setProjects} bills={bills} rabills={rabills} ledger={DATA.ledger} assign={assign} lib={lib} focus={activeProject} setFocus={setActiveProject} />}
        {view === "visits" && <Visits projects={live} meetings={meetings} setMeetings={setMeetings} team={sortedTeam} me={isEmp ? user.name : ""} focus={activeProject} setFocus={setActiveProject} />}
        {view === "ra" && <RaBills projects={live.filter(billsSeparately)} allProjects={projects} bills={bills} rabills={rabills} setRabills={setRabills} setProjects={setProjects} focus={activeProject} setFocus={setActiveProject} />}
        {view === "bills" && <BillsView {...{ projects: live, setProjects, bills, setBills, rabills, lib, ax, setAx, team: sortedTeam, focus: activeProject, setFocus: setActiveProject }} />}
        {view === "mytasks" && <TaskBoard rows={allTasks.filter((r) => r.owner === user.name)} team={sortedTeam} projects={active} setAx={setAx} />}
        {view === "me" && <MyProfile me={user.name} profiles={profiles} setProfiles={setProfiles} tasks={allTasks} />}
        {view === "expenses" && <Expenses me={user.name} isEmp={isEmp} projects={live} meetings={meetings} expenses={expenses} setExpenses={setExpenses} />}
        {view === "letters" && <LetterRegister focus={letterFocus} onFocusUsed={() => setLetterFocus(null)} />}
        {view === "myletters" && <MyLetters onCount={setLettersWaiting} />}
        {view === "setup" && <Setup {...{ projects, setProjects, team, setTeam, former, profiles, setProfiles, changePerson, me: account, lib, setLib, tasks: allTasks, onClearSeed, onImport: (d) => { if (d.lib) setLib(d.lib); if (d.projects) setProjects(d.projects); if (d.team) setTeam(d.team); if (d.assign) setAssign(d.assign); if (d.bills) setBills(d.bills); if (d.mpr) setMpr(d.mpr); if (d.former) setFormer(d.former); if (d.rabills) setRabills(d.rabills); if (d.meetings) setMeetings(d.meetings); if (d.profiles) setProfiles(d.profiles); if (d.expenses) setExpenses(d.expenses); if (d.letters) setLetters(d.letters); } }} />}
      </div>

      {alertOpen && (
        <Modal title="Pending work" onClose={() => { setAlertOpen(false); markSeen(account); }}>
          <AlertBody overdue={overdue} soon={soon} {...(isEmp ? {} : { bgAlerts, eotAlerts, momAlerts, claimAlerts, letterAlerts })} />
          <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
            <button style={btnPrimary} onClick={() => { setAlertOpen(false); setView(isEmp ? "mytasks" : "tasks"); markSeen(account); }}>Go to task follow-up</button>
            <button style={btn} onClick={() => { setAlertOpen(false); markSeen(account); }}>Don't show again today</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

const eotNo = (e) => (e.granted || 0) + 1;
function AlertBody({ overdue, soon, bgAlerts, eotAlerts, momAlerts, claimAlerts, letterAlerts }) {
  const group = (rows) => {
    const m = {};
    rows.forEach((r) => { const k = pName(r.project); (m[k] = m[k] || []).push(r); });
    return m;
  };
  const Block = ({ label, rows, color, bgc }) => {
    const g = group(rows);
    if (!rows.length) return null;
    return (
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color, marginBottom: 6 }}>{label} — {rows.length}</div>
        {Object.entries(g).map(([pn, list]) => (
          <div key={pn} style={{ background: bgc, borderRadius: 3, padding: "8px 10px", marginBottom: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{pn}</div>
            {list.slice(0, 8).map((r, i) => (
              <div key={i} style={{ fontSize: 12, display: "flex", gap: 8, padding: "2px 0" }}>
                <span style={{ flex: 1 }}>{r.act.name}</span>
                <span style={{ color: t.ink2 }}>{r.owner || "unassigned"}</span>
                <span style={{ fontVariantNumeric: "tabular-nums", width: 62 }}>{fmt(r.due)}</span>
              </div>
            ))}
            {list.length > 8 && <div style={{ fontSize: 11, color: t.ink3, marginTop: 3 }}>+{list.length - 8} more</div>}
          </div>
        ))}
      </div>
    );
  };
  const bgs = bgAlerts || [];
  const eots = eotAlerts || [];
  const moms = momAlerts || [];
  const claims = claimAlerts || [];
  const lets = letterAlerts || [];
  if (!overdue.length && !soon.length && !bgs.length && !eots.length && !moms.length && !claims.length && !lets.length)
    return <div style={{ fontSize: 13, color: t.ink3 }}>Nothing overdue, nothing due in the next seven days, and no guarantee close to expiry.</div>;
  return (
    <div>
      {claims.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: t.green, marginBottom: 6 }}>Ready to bill — {claims.length}</div>
          {claims.map((c, i) => (
            <div key={i} style={{ background: t.greenSoft, borderRadius: 3, padding: "6px 10px", marginBottom: 4, fontSize: 12, display: "flex", gap: 8 }}>
              <span style={{ fontWeight: 600, width: 160 }}>{pName(c.project)}</span>
              <Pill fg={t.deep} bg="#fff">{c.kind}</Pill>
              <span style={{ flex: 1 }}>{c.what}</span>
              <span style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{c.amount ? money(c.amount) : ""}</span>
            </div>
          ))}
        </div>
      )}
      {eots.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: t.red, marginBottom: 6 }}>Time limit — {eots.length}</div>
          {eots.map((e, i) => (
            <div key={i} style={{ background: e.d < 0 ? t.redSoft : t.amberSoft, borderRadius: 3, padding: "6px 10px", marginBottom: 4, fontSize: 12, display: "flex", gap: 8 }}>
              <span style={{ fontWeight: 600 }}>{pName(e.project)}</span>
              <span style={{ flex: 1 }}>
                {e.pending
                  ? `EOT-${e.pending.no || eotNo(e)} submitted ${fmt(e.pending.appliedOn)} — approval awaited from the client`
                  : e.d < 0 ? "completion date passed — EOT proposal needed" : "completion date approaching — start the EOT proposal"}
                {e.granted ? <span style={{ color: t.ink3 }}> · {e.granted} EOT already granted</span> : null}
              </span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(e.comp)}</span>
              <span style={{ fontWeight: 600 }}>{e.d < 0 ? `${Math.abs(e.d)}d over` : `${e.d}d`}</span>
            </div>
          ))}
        </div>
      )}
      <Block label="Overdue" rows={overdue} color={t.red} bgc={t.redSoft} />
      <Block label="Due within 7 days" rows={soon} color={t.amber} bgc={t.amberSoft} />
      {lets.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: t.amber, marginBottom: 6 }}>Letters awaiting a reply or action — {lets.length}</div>
          {(() => {
            const g = {};
            lets.forEach((x) => { (g[pName(x.project)] = g[pName(x.project)] || []).push(x.l); });
            return Object.entries(g).map(([pn, rows]) => (
              <div key={pn} style={{ background: t.amberSoft, borderRadius: 3, padding: "8px 10px", marginBottom: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{pn}</div>
                {rows.slice(0, 8).map((l, i) => (
                  <div key={i} style={{ fontSize: 12, display: "flex", gap: 8, padding: "2px 0" }}>
                    <span style={{ color: t.ink3, width: 34 }}>{l.serial}</span>
                    <span style={{ flex: 1 }}>{l.subject || l.number || l.category}</span>
                    <span style={{ color: t.ink2 }}>{l.referredTo || l.sentTo || ""}</span>
                    <span style={{ fontWeight: 600 }}>{l.actionType ? `${l.actionType} · ${l.actionStatus || "Pending"}` : "reply pending"}</span>
                  </div>
                ))}
                {rows.length > 8 && <div style={{ fontSize: 11, color: t.ink3, marginTop: 3 }}>+{rows.length - 8} more</div>}
              </div>
            ));
          })()}
        </div>
      )}

      {moms.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: t.amber, marginBottom: 6 }}>Minutes of meeting not yet submitted — {moms.length}</div>
          {moms.slice(0, 12).map((x, i) => (
            <div key={i} style={{ background: t.amberSoft, borderRadius: 3, padding: "6px 10px", marginBottom: 4, fontSize: 12, display: "flex", gap: 8 }}>
              <span style={{ fontWeight: 600, width: 160 }}>{pName(x.project)}</span>
              <span style={{ flex: 1 }}>{x.m.kind || "Meeting"}{x.m.purpose ? ` — ${x.m.purpose}` : ""}</span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(x.m.date)}</span>
              <span style={{ fontWeight: 600 }}>{x.age > 0 ? `${x.age}d ago` : "today"}</span>
            </div>
          ))}
        </div>
      )}
      {bgs.length > 0 && (
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: t.red, marginBottom: 6 }}>Guarantees expiring within 15 days — {bgs.length}</div>
          {bgs.map((b, i) => (
            <div key={i} style={{ background: b.d < 0 ? t.redSoft : t.amberSoft, borderRadius: 3, padding: "6px 10px", marginBottom: 4, fontSize: 12, display: "flex", gap: 8 }}>
              <span style={{ fontWeight: 600 }}>{pName(b.project)}</span>
              <span style={{ flex: 1 }}>
                {b.label}{b.bank ? ` · ${b.bank}` : ""}{b.no ? ` · ${b.no}` : ""}
                {b.renewable ? <b style={{ color: t.red }}> — issue the renewal before this date</b> : null}
              </span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(b.valid)}</span>
              <span style={{ fontWeight: 600 }}>{b.d < 0 ? `expired` : `${b.d}d left`}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- dashboard ---------- */
function Dashboard({ stages, bills, rabills, running, projects, countsFor, overdue, soon, onOpen }) {
  const runningFor = (pid) => running.filter((r) => r.project.id === pid);
  // Same basis as Bill summary → Position by project: RA claims where they exist,
  // otherwise the payment stages marked received.
  const finProg = (p) => {
    const cv = Number(p.contractValue) || 0;
    if (!cv) return null;
    const cat = catalogFor(p, bills);
    const ra = (rabills || {})[p.id] || [];
    const got = ra.length
      ? ra.filter((r) => r.status === "Received" && raKind(cat, r) !== "Excess").reduce((s, r) => s + raGross(p, cat, r), 0)
      : (bills[p.id] || []).filter((m) => m.state === "Received")
          .reduce((s, m) => s + (m.amt ? Number(m.amt) : (cv * (Number(m.pct) || 0)) / 100), 0);
    return (got / cv) * 100;
  };
  const claimedPct = (p) => (bills[p.id] || []).filter((m) => m.state === "Claimed" || m.state === "Received")
    .reduce((s, m) => s + (Number(m.pct) || 0), 0);
  const totCV = projects.reduce((s, p) => s + (Number(p.contractValue) || 0), 0);
  const totRec = projects.reduce((s, p) => s + (Number(p.received) || 0), 0);
  return (
    <div>
      <div style={{ display: "flex", gap: 22, flexWrap: "wrap", background: t.panel, border: `1px solid ${t.rule}`, borderRadius: 4, padding: "10px 14px", marginBottom: 16 }}>
        <Stat label="Live projects" value={projects.length} />
        <Stat label="Tasks running" value={running.length} tone={t.blue} />
        <Stat label="Fee value on hand" value={money(totCV)} />
        <Stat label="Received to date" value={money(totRec)} />
        <Stat label="Yet to be billed" value={money(totCV - totRec)} tone={t.amber} />
      </div>
      <Panel title="Stage position of every project" note={"One block per stage, plus a 9th where a project has its own excess and extra activities. Fill shows what has been submitted; a red cap means that stage holds something overdue. Financial progress is money actually received against the agreement value."}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
              <th style={{ padding: "6px 8px", width: 40 }}>Sr.</th>
              <th style={{ padding: "6px 8px", width: 190 }}>Project</th>
              <th style={{ padding: "6px 8px", width: 86 }}>Project no.</th>
              <th style={{ padding: "6px 8px", width: 74 }}>Client</th>
              <th style={{ padding: "6px 8px", width: 250 }}>Stages</th>
              <th style={{ padding: "6px 8px" }}>Running now</th>
              <th style={{ padding: "6px 8px", width: 106 }}>Financial progress</th>
              <th style={{ padding: "6px 8px", width: 86 }}>Fee claimed</th>
              <th style={{ padding: "6px 8px", width: 76 }}>Overdue</th>
            </tr></thead>
            <tbody>
              {projects.map((p, si) => {
                const c = countsFor(p.id);
                const late = Object.values(c).reduce((s, x) => s + x.late, 0);
                return (
                  <tr key={p.id} style={{ borderTop: `1px solid ${t.rule}`, verticalAlign: "top" }}>
                    <td style={{ padding: 8, color: t.ink3, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{si + 1}</td>
                    <td style={{ padding: 8, paddingLeft: isPkg(p) ? 22 : 8 }}>
                      <button onClick={() => onOpen(p)} style={{ background: "none", border: "none", padding: 0, font: `${isPkg(p) ? 500 : 600} 13px ${t.font}`, color: isPkg(p) ? t.ink2 : t.deep, cursor: "pointer", textAlign: "left" }}>
                        {isPkg(p) ? "↳ " : ""}{isPkg(p) ? p.name : pName(p)}
                      </button>
                    </td>
                    <td style={{ padding: 8, color: t.ink3, fontSize: 11 }}>{p.projNo || p.folder || "—"}</td>
                    <td style={{ padding: 8, color: t.ink2, fontSize: 12 }}>{p.client || "—"}</td>
                    <td style={{ padding: 8, minWidth: 230 }}><StageRail stages={stages} counts={c} onClick={() => onOpen(p)} /></td>
                    <td style={{ padding: 8, minWidth: 300, verticalAlign: "top" }}><Running rows={runningFor(p.id)} /></td>
                    <td style={{ padding: 8, fontSize: 12, fontVariantNumeric: "tabular-nums" }}>
                      {finProg(p) === null ? <span style={{ color: t.ink3 }}>—</span> : (
                        <div>
                          <b style={{ color: finProg(p) >= 99 ? t.green : t.ink }}>{finProg(p).toFixed(1)}%</b>
                          <div style={{ height: 4, background: "#E7E9E4", borderRadius: 2, marginTop: 3, overflow: "hidden" }}>
                            <div style={{ width: `${Math.min(100, finProg(p))}%`, height: "100%", background: t.deep, opacity: 0.65 }} />
                          </div>
                        </div>
                      )}
                    </td>
                    <td style={{ padding: 8, fontSize: 12, fontVariantNumeric: "tabular-nums" }}>
                      {claimedPct(p) ? `${Math.round(claimedPct(p))}%` : <span style={{ color: t.ink3 }}>—</span>}
                    </td>
                    <td style={{ padding: 8 }}>{late ? <Pill fg={t.red} bg={t.redSoft}>{late}</Pill> : <span style={{ color: t.ink3 }}>—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(400px,1fr))", gap: 16, marginTop: 16 }}>
        <Panel title={`Overdue — ${overdue.length}`} accent={t.red}><TaskLines rows={overdue} empty="Nothing overdue." /></Panel>
        <Panel title={`Next 7 days — ${soon.length}`} accent={t.amber}><TaskLines rows={soon} empty="Nothing falls due this week." /></Panel>
      </div>
    </div>
  );
}
function Running({ rows }) {
  if (!rows.length) return <span style={{ fontSize: 12, color: t.ink3 }}>nothing marked in progress</span>;
  return (
    <div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: "flex", gap: 6, alignItems: "baseline", fontSize: 12, padding: "2px 0", borderTop: i ? `1px solid ${t.rule}` : "none" }}>
          <span style={{ width: 5, height: 5, borderRadius: 5, background: t.blue, flexShrink: 0, position: "relative", top: -2 }} />
          <span style={{ flex: 1, minWidth: 0 }}>
            {r.act.name}
            {r.given ? <span style={{ color: t.ink3, fontSize: 11 }}> · allotted {fmt(r.given)}</span> : null}
          </span>
          {r.owner && <span style={{ color: t.ink3, fontSize: 11, flexShrink: 0 }}>{r.owner}</span>}
          <DueTag iso={r.due} status={r.status} />
        </div>
      ))}
    </div>
  );
}
function History({ r }) {
  const h = r.history || [];
  const [open, setOpen] = useState(false);
  if (!h.length) return null;
  const subs = h.filter((x) => x.status === "Submitted").length;
  const reopened = h.filter((x) => String(x.status).startsWith("Reopened")).length;
  const lastDone = [...h].reverse().find((x) => x.status === "Submitted" || x.status === "Approved");
  const lastBy = lastDone ? lastDone.by : "";
  return (
    <div style={{ marginTop: 3 }}>
      <button onClick={() => setOpen(!open)} style={{ border: "none", background: reopened ? t.amberSoft : "#F0F1EE", color: reopened ? t.amber : t.ink2, borderRadius: 3, fontSize: 11, fontWeight: 600, padding: "2px 7px", cursor: "pointer" }}>
        {reopened ? `revised ${reopened}×` : `${subs || h.length} submission${(subs || h.length) > 1 ? "s" : ""}`}{lastBy ? ` · ${lastBy}` : ""} {open ? "▴" : "▾"}
      </button>
      {open && (
        <div style={{ marginTop: 4, borderLeft: `2px solid ${t.rule}`, paddingLeft: 8 }}>
          {h.map((x, i) => (
            <div key={i} style={{ fontSize: 11, color: t.ink2, padding: "1px 0" }}>
              <span style={{ fontVariantNumeric: "tabular-nums", color: t.ink3 }}>{fmt(x.actual || x.on)}</span>{" "}
              <b style={{ fontWeight: 600 }}>{x.status}</b>
              {x.from && !["Submitted", "Approved", "Reopened"].includes(x.status)
                ? <span style={{ color: t.ink3 }}> from {x.from}{x.by ? <span style={{ color: t.deep }}> · {x.by}</span> : null}</span>
                : x.status === "Reopened"
                ? <span>{x.by ? <span style={{ color: t.deep }}> for {x.by}</span> : null}{x.prevBy ? <span style={{ color: t.ink3 }}> — previously submitted by {x.prevBy}</span> : null}</span>
                : x.by ? <span style={{ color: t.deep }}> by {x.by}</span> : null}
              {x.due ? <span style={{ color: t.ink3 }}> · was due {fmt(x.due)}</span> : null}
              {x.remarks ? <span style={{ color: t.ink3 }}> · {x.remarks}</span> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
function Stat({ label, value, tone }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: t.ink3 }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: tone || t.ink, fontVariantNumeric: "tabular-nums" }}>{value}</div>
    </div>
  );
}
function TaskLines({ rows, empty }) {
  if (!rows.length) return <div style={{ color: t.ink3, fontSize: 13, padding: "6px 0" }}>{empty}</div>;
  return <div>{rows.slice(0, 40).map((r, i) => (
    <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline", padding: "6px 0", borderTop: i ? `1px solid ${t.rule}` : "none" }}>
      <span style={{ fontSize: 11, color: t.ink3, width: 150, flexShrink: 0 }}>{pLabel(r.project, [])}</span>
      <span style={{ fontSize: 13, flex: 1 }}><b style={{ color: t.ink3, fontWeight: 600 }}>{r.act.code}</b> {r.act.name}</span>
      <span style={{ fontSize: 12, color: t.ink2, width: 90, flexShrink: 0 }}>{r.owner || "unassigned"}</span>
      <span style={{ fontSize: 12, fontVariantNumeric: "tabular-nums", width: 62, flexShrink: 0 }}>{fmt(r.due)}</span>
      <DueTag iso={r.due} status={r.status} />
    </div>
  ))}</div>;
}

/* ---------- assignment row (shared) ---------- */
function AssignCells({ r, onPatch, team, suggest, clerical, defaults }) {
  const dft = defaults || {};
  const st = r.status || "Not started";
  const ss = STATUS_STYLE[st];
  const setDays = (n) => onPatch({ days: n, due: addDays(r.given || todayISO(), n), given: r.given || todayISO() });
  const setGiven = (g) => onPatch({ given: g, due: r.days ? addDays(g, r.days) : r.due });
  const setDue = (d) => onPatch({ due: d, days: r.given ? diffDays(r.given, d) : r.days });
  const rv = reviewDays(r);
  const takenRaw = r.given && r.actual ? diffDays(r.given, r.actual) : "";
  const taken = takenRaw === "" ? "" : Math.max(0, takenRaw - rv);
  const delay = r.due && r.actual ? diffDays(r.due, r.actual) - rv : "";
  const rating = delay === "" ? null : scoreDelay(delay);
  return (
    <>
      <td style={{ padding: 4, verticalAlign: "top" }}>
        <select value={r.owner || ""} onChange={(e) => onPatch({ owner: e.target.value })} style={sm}>
          <option value="">{dft.owner ? `— ${dft.owner} (standard)` : suggest ? `— ${suggest} (suggested)` : "— unassigned"}</option>
          {r.owner && !team.includes(r.owner) && <option value={r.owner}>{r.owner} (left)</option>}
          {team.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </td>
      <td style={{ padding: 4, verticalAlign: "top" }}>
        <select value={st} onChange={(e) => {
          const v = e.target.value;
          const patch = { status: v };
          if (["In progress", "Review", "Compliance", "Submitted"].includes(v)) {
            if (!r.owner && dft.owner) patch.owner = dft.owner;
            if (!r.given) patch.given = todayISO();
            if (!clerical && !r.days && dft.days) {
              patch.days = dft.days;
              patch.due = addDays(r.given || todayISO(), dft.days);
            }
          }
          onPatch(patch);
        }} style={{ ...sm, color: ss.fg, background: ss.bg, fontWeight: 600 }}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </td>
      <td style={{ padding: 4, verticalAlign: "top" }}><input type="date" value={r.given || ""} onChange={(e) => setGiven(e.target.value)} style={sm} /></td>
      <td style={{ padding: 4, verticalAlign: "top" }}>
        {clerical ? <div style={{ textAlign: "center", color: t.ink3, fontSize: 12, paddingTop: 5 }}>—</div>
          : <input type="number" min="0" placeholder="days" value={r.days ?? ""} onChange={(e) => setDays(e.target.value)} style={{ ...sm, textAlign: "center" }} />}
      </td>
      <td style={{ padding: 4, verticalAlign: "top" }}>
        {clerical ? <div style={{ textAlign: "center", color: t.ink3, fontSize: 12, paddingTop: 5 }}>—</div>
          : <input type="date" value={r.due || ""} onChange={(e) => setDue(e.target.value)} style={sm} />}
      </td>
      <td style={{ padding: 4, verticalAlign: "top" }}>
        <input type="date" value={r.actual || ""} onChange={(e) => onPatch({ actual: e.target.value, status: r.status || "Submitted" })} style={sm} />
      </td>
      <td style={{ padding: "6px 6px", verticalAlign: "top", textAlign: "center", fontSize: 12, fontVariantNumeric: "tabular-nums", color: t.ink2 }}
        title={rv ? `${takenRaw} days elapsed, less ${rv} in review` : ""}>
        {taken === "" ? <span style={{ color: t.ink3 }}>—</span> : taken}
        {rv ? <div style={{ fontSize: 9.5, color: t.ink3 }}>−{rv} review</div> : null}
      </td>
      <td style={{ padding: "6px 6px", verticalAlign: "top", textAlign: "center", fontSize: 12, fontVariantNumeric: "tabular-nums" }}>
        {clerical || delay === "" ? <span style={{ color: t.ink3 }}>—</span>
          : delay > 0 ? <span style={{ color: t.red, fontWeight: 600 }}>{delay}</span>
          : <span style={{ color: t.green, fontWeight: 600 }}>{delay}</span>}
      </td>
      <td style={{ padding: "6px 6px", verticalAlign: "top", textAlign: "center" }}>
        {clerical ? <span style={{ color: t.ink3, fontSize: 11, fontStyle: "italic" }}>n/a</span>
          : rating === null ? <span style={{ color: t.ink3, fontSize: 12 }}>—</span>
          : <span style={{ fontSize: 12, fontWeight: 700, color: rating >= 4 ? t.green : rating === 3 ? t.amber : t.red }}>{rating}</span>}
      </td>
      <td style={{ padding: 4, verticalAlign: "top" }}><input value={r.remarks || ""} placeholder="pending with…" onChange={(e) => onPatch({ remarks: e.target.value })} style={sm} /></td>
    </>
  );
}
const ASSIGN_HEADS = ["Allotted to", "Status", "Allotted on", "Days", "Due", "Submitted on", "Days taken", "Delay", "Rating", "Remarks"];
const ASSIGN_W = [122, 122, 118, 56, 118, 118, 58, 56, 50, 150];

/* ---------- project stage checklist ---------- */
// The same checklist read the other way round — by the heading each activity sits under
// rather than by the stage it falls in. Counts ignore not-applicable rows, exactly as the
// stage rail does, so the two readings always agree on the totals.
function HeadingBreakdown({ lib, p, ax }) {
  const [open, setOpen] = useState(false);
  const [openHead, setOpenHead] = useState(null);
  const pool = tasksFor(lib, p);
  const rows = pool.filter((a) => !hasKids(pool, a.id));
  const groups = ACTIVITY_HEADINGS.concat([""]).map((h) => {
    const list = rows.filter((a) => headOf(a) === h);
    const g = { h, list, total: 0, done: 0, open: 0, late: 0, na: 0 };
    list.forEach((a) => {
      const r = ax(p.id, a.id);
      const st = r.status || "Not started";
      if (st === "Not applicable") { g.na++; return; }
      g.total++;
      if (DONE(st)) g.done++;
      else { g.open++; if (r.due && days(r.due) < 0) g.late++; }
    });
    return g;
  }).filter((g) => g.list.length);
  const tot = groups.reduce((a, g) => a + g.total, 0);
  const don = groups.reduce((a, g) => a + g.done, 0);

  return (
    <Panel title="By heading"
      note={open ? "Every activity on this project grouped by the heading it sits under on the activity checklist sheet. Click a heading to see its activities. Headings are set per activity under Setup › Activity library." : undefined}
      right={
        <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
          <Stat label="Closed" value={`${don} / ${tot}`} />
          <button style={btn} onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"}</button>
        </div>
      }>
      {!open ? (
        <div style={{ fontSize: 12.5, color: t.ink3 }}>
          {groups.length} headings · {tot} activities · {don} closed
          {groups.some((g) => g.late) && <span style={{ color: t.red }}>{` · ${groups.reduce((a, g) => a + g.late, 0)} overdue`}</span>}
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
              <th style={{ padding: "6px 8px", minWidth: 230 }}>Heading</th>
              <th style={{ padding: "6px 8px", width: 70, textAlign: "right" }}>Total</th>
              <th style={{ padding: "6px 8px", width: 80, textAlign: "right" }}>Closed</th>
              <th style={{ padding: "6px 8px", width: 70, textAlign: "right" }}>Open</th>
              <th style={{ padding: "6px 8px", width: 80, textAlign: "right" }}>Overdue</th>
              <th style={{ padding: "6px 8px", width: 70, textAlign: "right" }}>N/A</th>
              <th style={{ padding: "6px 8px", width: 120 }}>Progress</th>
            </tr></thead>
            <tbody>
              {groups.map((g) => {
                const pct = g.total ? Math.round((g.done / g.total) * 100) : null;
                const isOpen = openHead === g.h;
                return (
                  <React.Fragment key={g.h || "__none"}>
                    <tr style={{ borderTop: `1px solid ${t.rule}`, cursor: "pointer", background: isOpen ? t.deepSoft : "transparent" }}
                      onClick={() => setOpenHead(isOpen ? null : g.h)}>
                      <td style={{ padding: "6px 8px", fontWeight: 600 }}>
                        <span style={{ color: t.ink3, marginRight: 6 }}>{isOpen ? "▾" : "▸"}</span>
                        {g.h || <span style={{ color: t.ink3, fontWeight: 400 }}>No heading set</span>}
                      </td>
                      <td style={{ padding: "6px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{g.total}</td>
                      <td style={{ padding: "6px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums", color: t.green }}>{g.done || ""}</td>
                      <td style={{ padding: "6px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{g.open || ""}</td>
                      <td style={{ padding: "6px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums", color: t.red }}>{g.late || ""}</td>
                      <td style={{ padding: "6px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums", color: t.ink3 }}>{g.na || ""}</td>
                      <td style={{ padding: "6px 8px" }}>
                        {pct === null ? <span style={{ color: t.ink3, fontSize: 11 }}>—</span> : (
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            <div style={{ flex: 1, height: 6, background: t.rule, borderRadius: 3, overflow: "hidden" }}>
                              <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? t.green : t.deep }} />
                            </div>
                            <span style={{ fontSize: 11, color: t.ink3, width: 30, textAlign: "right" }}>{pct}%</span>
                          </div>
                        )}
                      </td>
                    </tr>
                    {isOpen && g.list.map((a) => {
                      const r = ax(p.id, a.id);
                      const st = r.status || "Not started";
                      return (
                        <tr key={a.id} style={{ borderTop: `1px solid ${t.rule}`, background: "#FAFBFA" }}>
                          <td style={{ padding: "4px 8px 4px 26px", fontSize: 12.5 }}>
                            <span style={{ color: t.ink3, marginRight: 6 }}>{a.code}</span>{a.name}
                          </td>
                          <td colSpan={5} style={{ padding: "4px 8px", fontSize: 12 }}>
                            <Pill fg={DONE(st) ? t.green : st === "Not applicable" ? t.ink3 : t.amber}
                              bg={DONE(st) ? t.greenSoft : st === "Not applicable" ? "#F0F1EE" : t.amberSoft}>{st}</Pill>
                            {r.owner ? <span style={{ color: t.ink3, marginLeft: 8 }}>{r.owner}</span> : null}
                          </td>
                          <td style={{ padding: "4px 8px", fontSize: 11.5, color: t.ink3 }}>{r.due ? fmt(r.due) : ""}</td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

function ProjectView({ lib, parents, kids, projects, setProjects, bills, activeProject, setActiveProject, openStage, setOpenStage, ax, setAx, team, countsFor }) {
  const pid = activeProject || (projects[0] && projects[0].id);
  const p = projects.find((x) => x.id === pid);
  const [hideDone, setHideDone] = useState(false);
  if (!p) return <Panel title="No projects yet">Add one under Setup.</Panel>;
  const counts = countsFor(p.id);
  // activities a claim depends on — these are the ones that release money
  const rfpLinks = {};
  (bills[p.id] || []).forEach((m) => (m.linked || []).forEach((tid) => {
    rfpLinks[tid] = rfpLinks[tid] || [];
    rfpLinks[tid].push(`${m.item ? m.item + ". " : ""}${m.name || "payment stage"}${m.pct ? ` · ${m.pct}%` : ""}`);
  }));
  const exLinks = {};
  (p.excess || []).forEach((x) => (x.payStages || []).forEach((s) => (s.linked || []).forEach((tid) => {
    exLinks[tid] = exLinks[tid] || [];
    exLinks[tid].push(`${x.desc || "excess item"} · ${s.item ? s.item + ". " : ""}${s.name || "stage"}${s.pct ? ` · ${s.pct}%` : ""} · ${x.state || "proposal"}`);
  })));
  const linkedAnywhere = (id) => !!(rfpLinks[id] || exLinks[id]);

  return (
    <div>
      <Panel title={pLabel(p, projects)}
        note={`${p.client || "Client not set"} — set owner, hand-over date and the number of days allowed. Rows with an amber edge feed a claim — the ₹ tag marks an RFP payment stage, the ⚠ tag an excess item. Hover a tag for the full list.`}
        right={<select value={pid} onChange={(e) => setActiveProject(e.target.value)} style={{ ...inputStyle, width: 290 }}>{projects.map((x) => <option key={x.id} value={x.id}>{pLabel(x, projects)}</option>)}</select>}>
        <StageRail stages={lib.stages} counts={counts} onClick={(s) => setOpenStage(s)} />
        <label style={{ display: "inline-flex", gap: 6, alignItems: "center", fontSize: 12, color: t.ink2, marginTop: 12 }}>
          <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} /> Hide not-applicable rows
        </label>
      </Panel>

      <div style={{ marginTop: 16 }}>
        <HeadingBreakdown lib={lib} p={p} ax={ax} />
      </div>

      <div style={{ marginTop: 16 }}>
        {lib.stages.map((s) => {
          const c = counts[s.id] || { done: 0, total: 0, late: 0 };
          const open = openStage === s.id;
          const rows = parents.filter((a) => a.stage === s.id);
          let lastGroup = null;
          return (
            <div key={s.id} style={{ background: t.panel, border: `1px solid ${t.rule}`, borderRadius: 4, marginBottom: 8 }}>
              <button onClick={() => setOpenStage(open ? null : s.id)} style={{ width: "100%", display: "flex", gap: 12, alignItems: "center", background: open ? t.deepSoft : "transparent", border: "none", padding: "10px 14px", cursor: "pointer", textAlign: "left", borderRadius: 4 }}>
                <span style={{ fontWeight: 700, color: t.deep, width: 18 }}>{s.no}</span>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</span>
                <span style={{ marginLeft: "auto", fontSize: 12, color: t.ink3, fontVariantNumeric: "tabular-nums" }}>{c.done}/{c.total} closed</span>
                {c.late > 0 && <Pill fg={t.red} bg={t.redSoft}>{c.late} overdue</Pill>}
              </button>
              {open && (
                <div style={{ overflowX: "auto", borderTop: `1px solid ${t.rule}` }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left", background: "#FAFBFA" }}>
                      <th style={{ padding: "6px 8px", width: 46 }}>No.</th>
                      <th style={{ padding: "6px 8px" }}>Activity</th>
                      {ASSIGN_HEADS.map((h, i) => <th key={h} style={{ padding: "6px 8px", width: ASSIGN_W[i] }}>{h}</th>)}
                    </tr></thead>
                    <tbody>
                      {rows.map((a) => {
                        const block = [];
                        if (a.group && a.group !== lastGroup) {
                          lastGroup = a.group;
                          block.push(
                            <tr key={"g" + a.id} style={{ background: "#F4F6F3" }}>
                              <td colSpan={2 + ASSIGN_HEADS.length} style={{ padding: "5px 10px", fontSize: 12, fontWeight: 700, color: t.deep }}>{a.group}</td>
                            </tr>
                          );
                        }
                        const kidList = kids(a.id);
                        if (kidList.length) {
                          const doneK = kidList.filter((k) => DONE(ax(p.id, k.id).status || "")).length;
                          const naK = kidList.filter((k) => (ax(p.id, k.id).status || "") === "Not applicable").length;
                          block.push(
                            <tr key={a.id} style={{ borderTop: `1px solid ${t.rule}`, background: "#FAFBFA" }}>
                              <td style={{ padding: "6px 8px", color: t.ink3, fontSize: 12, verticalAlign: "top" }}>{a.code}</td>
                              <td style={{ padding: "6px 8px", fontWeight: 600 }}>{a.name}</td>
                              <td colSpan={ASSIGN_HEADS.length} style={{ padding: "6px 8px", fontSize: 11.5, color: t.ink3 }}>
                                {doneK}/{kidList.length - naK} sub-activities submitted — allot the work on the rows below
                              </td>
                            </tr>
                          );
                        }
                        const all = kidList.length ? kidList : [a];
                        all.forEach((x) => {
                          const r = ax(p.id, x.id);
                          const st = r.status || "Not started";
                          if (hideDone && st === "Not applicable") return;
                          const sub = !!x.parent;
                          block.push(
                            <tr key={x.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                              <td style={{ padding: "6px 8px", color: t.ink3, fontSize: 12, verticalAlign: "top", paddingLeft: sub ? 20 : 8 }}>{x.code}</td>
                              <td style={{ padding: "6px 8px", verticalAlign: "top", paddingLeft: sub ? 22 : 8, borderLeft: linkedAnywhere(x.id) ? `3px solid ${t.amber}` : "none" }}>
                                <div style={{ color: sub ? t.ink2 : t.ink, fontSize: sub ? 12.5 : 13, fontWeight: linkedAnywhere(x.id) ? 600 : 400 }}>{sub ? "↳ " : ""}{x.name}</div>
                                {linkedAnywhere(x.id) ? (
                                  <div style={{ marginTop: 3, display: "flex", gap: 4, flexWrap: "wrap" }}>
                                    {rfpLinks[x.id] ? (
                                      <Pill fg={t.amber} bg={t.amberSoft} title={rfpLinks[x.id].join("\n")}>
                                        ₹ billing — {rfpLinks[x.id].length > 1 ? `${rfpLinks[x.id].length} payment stages` : rfpLinks[x.id][0]}
                                      </Pill>
                                    ) : null}
                                    {exLinks[x.id] ? (
                                      <Pill fg={t.red} bg={t.redSoft} title={exLinks[x.id].join("\n")}>
                                        ⚠ excess — {exLinks[x.id].length > 1 ? `${exLinks[x.id].length} excess stages` : exLinks[x.id][0]}
                                      </Pill>
                                    ) : null}
                                  </div>
                                ) : null}
                                <div style={{ marginTop: 3 }}><DueTag iso={r.due} status={st} /></div>
                                <History r={r} />
                              </td>
                              <AssignCells r={r} team={team} clerical={x.clerical} defaults={{ owner: x.owner, days: x.days }} suggest={suggestOwner(x.name)} onPatch={(patch) => setAx(p.id, x.id, patch)} />
                            </tr>
                          );
                        });
                        return block;
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}

        <ExtraStage p={p} team={team} ax={ax} setAx={setAx} hideDone={hideDone} rfpLinks={rfpLinks} exLinks={exLinks}
          open={openStage === "extra"} onToggle={() => setOpenStage(openStage === "extra" ? null : "extra")}
          onChange={(next) => setProjects((ps) => ps.map((x) => (x.id === p.id ? { ...x, extras: next } : x)))} />
      </div>
    </div>
  );
}

function ExtraStage({ p, team, ax, setAx, hideDone, rfpLinks, exLinks, open, onToggle, onChange }) {
  const rfp = rfpLinks || {}, ex = exLinks || {};
  const linkedAnywhere = (id) => !!(rfp[id] || ex[id]);
  const list = extrasOf(p);
  const done = list.filter((a) => DONE(ax(p.id, a.id).status || "")).length;
  const add = () => onChange([...list, { id: uid("x9"), stage: "extra", parent: null, group: null, code: `9.${list.length + 1}`, name: "" }]);
  const rename = (id, name) => onChange(list.map((a) => (a.id === id ? { ...a, name } : a)));
  const remove = (id) => onChange(list.filter((a) => a.id !== id).map((a, i) => ({ ...a, code: `9.${i + 1}` })));
  return (
    <div style={{ background: t.panel, border: `1px solid ${t.rule}`, borderRadius: 4, marginBottom: 8 }}>
      <button onClick={onToggle} style={{ width: "100%", display: "flex", gap: 12, alignItems: "center", background: open ? t.deepSoft : "transparent", border: "none", padding: "10px 14px", cursor: "pointer", textAlign: "left", borderRadius: 4 }}>
        <span style={{ fontWeight: 700, color: t.deep, width: 18 }}>9</span>
        <span style={{ fontWeight: 600, fontSize: 14 }}>Excess and extra activities</span>
        <span style={{ fontSize: 11, color: t.ink3 }}>for this project only</span>
        <span style={{ marginLeft: "auto", fontSize: 12, color: t.ink3, fontVariantNumeric: "tabular-nums" }}>{done}/{list.length} closed</span>
      </button>
      {open && (
        <div style={{ borderTop: `1px solid ${t.rule}` }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left", background: "#FAFBFA" }}>
                <th style={{ padding: "6px 8px", width: 46 }}>No.</th>
                <th style={{ padding: "6px 8px" }}>Extra report or activity</th>
                {ASSIGN_HEADS.map((h, i) => <th key={h} style={{ padding: "6px 8px", width: ASSIGN_W[i] }}>{h}</th>)}
                <th style={{ padding: "6px 8px", width: 44 }} />
              </tr></thead>
              <tbody>
                {list.map((a) => {
                  const r = ax(p.id, a.id);
                  const st = r.status || "Not started";
                  if (hideDone && st === "Not applicable") return null;
                  return (
                    <tr key={a.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                      <td style={{ padding: "6px 8px", color: t.ink3, fontSize: 12, verticalAlign: "top" }}>{a.code}</td>
                      <td style={{ padding: 4, verticalAlign: "top", borderLeft: linkedAnywhere(a.id) ? `3px solid ${t.amber}` : "none" }}>
                        <input value={a.name} placeholder="e.g. Additional GAD for ROB at km 24+300"
                          onChange={(e) => rename(a.id, e.target.value)}
                          style={{ ...sm, fontWeight: linkedAnywhere(a.id) ? 600 : 400 }} />
                        {linkedAnywhere(a.id) ? (
                          <div style={{ marginTop: 3, display: "flex", gap: 4, flexWrap: "wrap" }}>
                            {rfp[a.id] ? (
                              <Pill fg={t.amber} bg={t.amberSoft} title={rfp[a.id].join("\n")}>
                                ₹ billing — {rfp[a.id].length > 1 ? `${rfp[a.id].length} payment stages` : rfp[a.id][0]}
                              </Pill>
                            ) : null}
                            {ex[a.id] ? (
                              <Pill fg={t.red} bg={t.redSoft} title={ex[a.id].join("\n")}>
                                ⚠ excess — {ex[a.id].length > 1 ? `${ex[a.id].length} excess stages` : ex[a.id][0]}
                              </Pill>
                            ) : null}
                          </div>
                        ) : null}
                        <div style={{ marginTop: 3 }}><DueTag iso={r.due} status={st} /></div>
                        <History r={r} />
                      </td>
                      <AssignCells r={r} team={team} suggest="" onPatch={(patch) => setAx(p.id, a.id, patch)} />
                      <td style={{ padding: 4, textAlign: "right", verticalAlign: "top" }}>
                        <button style={{ ...btn, color: t.red, padding: "3px 7px" }} onClick={() => remove(a.id)}>×</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ padding: 10 }}>
            <button style={btnPrimary} onClick={add}>Add an extra activity</button>
            <span style={{ fontSize: 11.5, color: t.ink3, marginLeft: 10 }}>These belong to this project alone and never touch the master checklist.</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- task follow-up ---------- */
function TaskBoard({ rows, team, projects, setAx }) {
  const [owner, setOwner] = useState(""); const [proj, setProj] = useState(""); const [when, setWhen] = useState("open");
  const filtered = rows
    .filter((r) => (owner ? r.owner === owner : true))
    .filter((r) => (proj ? r.project.id === proj : true))
    .filter((r) => {
      if (when === "all") return true;
      if (!isOpen(r.status)) return false;
      if (when === "open") return true;
      const d = r.due ? days(r.due) : null;
      if (when === "overdue") return d !== null && d < 0;
      if (when === "week") return d !== null && d >= 0 && d <= 7;
      if (when === "nodate") return d === null;
      return true;
    })
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));

  const byOwner = {};
  rows.forEach((r) => {
    if (!isOpen(r.status)) return;
    const k = r.owner || "unassigned";
    byOwner[k] = byOwner[k] || { open: 0, late: 0 };
    byOwner[k].open++;
    if (r.due && days(r.due) < 0) byOwner[k].late++;
  });

  return (
    <div>
      <Panel title="Who is holding what" note="Counts cover activities you have started tracking — anything with an owner, date, status or remark.">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {Object.entries(byOwner).sort((a, b) => b[1].open - a[1].open).map(([k, v]) => (
            <button key={k} onClick={() => setOwner(owner === k || k === "unassigned" ? "" : k)}
              style={{ border: `1px solid ${owner === k ? t.deep : t.rule}`, background: owner === k ? t.deepSoft : "#fff", borderRadius: 3, padding: "6px 10px", cursor: "pointer", textAlign: "left" }}>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{k}</div>
              <div style={{ fontSize: 11, color: t.ink3 }}>{v.open} open{v.late ? " · " : ""}{v.late ? <span style={{ color: t.red, fontWeight: 600 }}>{v.late} late</span> : null}</div>
            </button>
          ))}
          {!Object.keys(byOwner).length && <div style={{ fontSize: 13, color: t.ink3 }}>Assign an owner on the stage checklist and people appear here.</div>}
        </div>
      </Panel>

      <div style={{ marginTop: 16 }}>
        <Panel title={`Task list — ${filtered.length}`} right={
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <select value={when} onChange={(e) => setWhen(e.target.value)} style={{ ...inputStyle, width: 145 }}>
              <option value="open">All open</option><option value="overdue">Overdue</option>
              <option value="week">Due in 7 days</option><option value="nodate">No date set</option><option value="all">Everything</option>
            </select>
            <select value={proj} onChange={(e) => setProj(e.target.value)} style={{ ...inputStyle, width: 165 }}>
              <option value="">All projects</option>{projects.map((p) => <option key={p.id} value={p.id}>{pLabel(p, projects)}</option>)}
            </select>
            <select value={owner} onChange={(e) => setOwner(e.target.value)} style={{ ...inputStyle, width: 145 }}>
              <option value="">Everyone</option>{team.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        }>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
                <th style={{ padding: "6px 8px", width: 130 }}>Project</th>
                <th style={{ padding: "6px 8px" }}>Activity</th>
                {ASSIGN_HEADS.map((h, i) => <th key={h} style={{ padding: "6px 8px", width: ASSIGN_W[i] }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={i} style={{ borderTop: `1px solid ${t.rule}` }}>
                    <td style={{ padding: "6px 8px", fontSize: 12, color: t.ink2, verticalAlign: "top" }}>{pName(r.project)}</td>
                    <td style={{ padding: "6px 8px", verticalAlign: "top" }}>
                      <b style={{ color: t.ink3, fontWeight: 600 }}>{r.act.code}</b> {r.act.name}
                      {r.parentName && <div style={{ fontSize: 11, color: t.ink3 }}>under {r.parentName}</div>}
                      <div style={{ marginTop: 3 }}><DueTag iso={r.due} status={r.status} /></div>
                      <History r={r} />
                    </td>
                    <AssignCells r={r} team={team} clerical={r.act.clerical} defaults={{ owner: r.act.owner, days: r.act.days }} suggest="" onPatch={(patch) => setAx(r.project.id, r.act.id, patch)} />
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length && <div style={{ padding: "10px 0", color: t.ink3, fontSize: 13 }}>No tasks match this filter.</div>}
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ---------- RA bills ---------- */
function BillsView({ projects, setProjects, bills, setBills, rabills, lib, ax, setAx, team, focus, setFocus }) {
  const hosts = projects.filter(billsSeparately);
  const hostOf = (id) => {
    const found = projects.find((x) => x.id === id);
    return found ? billHost(found, projects).id : "";
  };
  const pid = hostOf(focus) || (hosts[0] ? hosts[0].id : "");
  const setPid = setFocus;
  const [picker, setPicker] = useState(null);
  const [xPicker, setXPicker] = useState(null);
  const p = projects.find((x) => x.id === pid);
  const shared = p ? projects.filter((x) => x.parentId === p.id && !billsSeparately(x)) : [];
  const list = bills[pid] || [];
  const raList = (rabills || {})[pid] || [];
  const catalog = p ? catalogFor(p, bills) : [];
  const byId = {}; lib.tasks.forEach((x) => (byId[x.id] = x));

  const setList = (next) => setBills({ ...bills, [pid]: next });
  const patch = (id, o) => setList(list.map((m) => (m.id === id ? { ...m, ...o } : m)));
  const addMilestone = () => setList([...list, { id: uid("m"), name: "", pct: "", amt: "", linked: [], planned: "", state: "Not due" }]);
  const applyTemplate = () => setList(RFP_TEMPLATE.map((x) => ({ id: uid("m"), name: x.name, pct: x.pct, linked: [], planned: "", state: "Not due" })));

  const readiness = (m) => {
    if (!m.linked || !m.linked.length) return { ready: false, pending: [] };
    const pending = m.linked.filter((tid) => !DONE(ax(pid, tid).status || "Not started"));
    return { ready: pending.length === 0, pending };
  };
  if (!p) return <Panel title="No projects yet">Add one under Setup.</Panel>;
  const cv = Number(p && p.contractValue) || 0;
  const taxPct = Number(p && p.taxPct) || 0;
  const claimed = list.filter((m) => m.state === "Claimed" || m.state === "Received").reduce((s, m) => s + (Number(m.pct) || 0), 0);
  const amountOf = (m) => (m.amt ? Number(m.amt) : cv && m.pct ? (cv * Number(m.pct)) / 100 : 0);
  const upd = (o) => setProjects((ps) => ps.map((x) => (x.id === pid ? { ...x, ...o } : x)));
  const bp = p ? bidPct(p) : null;
  const comp = p ? completionOf(p) : "";
  const dc = comp ? days(comp) : null;


  return (
    <div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 14, background: t.panel, border: `1px solid ${t.rule}`, borderRadius: 4, padding: "10px 14px" }}>
        <span style={{ fontSize: 12, color: t.ink3 }}>Project</span>
        <select value={pid} onChange={(e) => setPid(e.target.value)} style={{ ...inputStyle, width: 320 }}>
          {hosts.map((x) => <option key={x.id} value={x.id}>{pLabel(x, projects)}</option>)}
        </select>
        <span style={{ marginLeft: "auto", fontSize: 12, color: t.ink2 }}>{p.projNo || ""}{p.folder ? ` · code ${p.folder}` : ""}</span>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Securities p={p} onPatch={upd} />
      </div>

      <div style={{ marginBottom: 16 }}>
        <ContractDetails key={p.id} p={p} onPatch={upd} team={team} />
      </div>

      <Panel title="RA bill schedule"
        note="Set out the payment stages from that project's RFP, link each one to the reports that must be submitted and approved for it, and the app tells you what is still blocking the claim. Percentages below are only a starting template — check them against the actual agreement."
>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
          <Fld label="Estimated tender cost (excl. GST)" w={170}>
            <input type="number" value={p.tenderCost ?? ""} onChange={(e) => upd({ tenderCost: e.target.value })} style={inputStyle} /></Fld>
          <Fld label="Consultancy fees (excl. GST)" w={170}>
            <input type="number" value={p.contractValue ?? ""} onChange={(e) => upd({ contractValue: e.target.value })} style={inputStyle} /></Fld>
          <Fld label="Bid" w={110}>
            <div style={{ ...inputStyle, background: "#FAFBFA", fontWeight: 700, color: bp === null ? t.ink3 : bp < 0 ? t.green : t.red }}>
              {bp === null ? "—" : `${Math.abs(bp).toFixed(2)}% ${bp < 0 ? "below" : "above"}`}
            </div></Fld>
          <Fld label="GST %" w={70}><input type="number" value={p.taxPct ?? ""} onChange={(e) => upd({ taxPct: e.target.value })} style={inputStyle} /></Fld>
          <Fld label="Project no." w={120}><input value={p.projNo || ""} placeholder="GSIR2509R" onChange={(e) => upd({ projNo: e.target.value })} style={inputStyle} /></Fld>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start", marginTop: 10 }}>
          <Fld label="Date of work order / LOA" w={150}><input type="date" value={p.loa || ""} onChange={(e) => upd({ loa: e.target.value })} style={inputStyle} /></Fld>
          <Fld label="Duration (days)" w={110}><input type="number" value={p.duration ?? ""} placeholder="365" onChange={(e) => upd({ duration: e.target.value })} style={inputStyle} /></Fld>
          <Fld label="Stipulated completion (with EOT)" w={200}>
            <div style={{ ...inputStyle, background: "#FAFBFA", display: "flex", gap: 8, alignItems: "center" }}>
              <b style={{ fontVariantNumeric: "tabular-nums" }}>{comp ? fmt(comp) : "—"}</b>
              {p.actualCompletion ? <Pill fg={t.green} bg={t.greenSoft}>closed</Pill>
                : comp && (dc < 0 ? <Pill fg={t.red} bg={t.redSoft}>{Math.abs(dc)}d over</Pill>
                : dc <= 15 ? <Pill fg={t.amber} bg={t.amberSoft}>{dc}d left</Pill>
                : <Pill fg={t.ink3} bg="#F0F1EE">{dc}d left</Pill>)}
            </div></Fld>
          <Fld label="Actual completion (type on closure)" w={190}>
            <input type="date" value={p.actualCompletion || ""} onChange={(e) => upd({ actualCompletion: e.target.value })} style={inputStyle} /></Fld>
          <Fld label="Team leader" w={170}><input value={p.teamLeader || ""} placeholder="Mr. …" onChange={(e) => upd({ teamLeader: e.target.value })} style={inputStyle} /></Fld>
          <Fld label="Authorised signatory" w={170}><input value={p.signatory || ""} onChange={(e) => upd({ signatory: e.target.value })} style={inputStyle} /></Fld>
        </div>

        <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.rule}`, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ fontSize: 12, color: t.ink2 }}>
            Claimed so far: <b>{Math.round(claimed * 100) / 100}%</b>{cv ? ` · ${money(cv * claimed / 100)}` : ""}
            {p.received ? <span> · received {money(p.received)}</span> : null}
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
            <button style={btn} onClick={applyTemplate}>Load standard template</button>
            <button style={btnPrimary} onClick={addMilestone}>Add payment stage</button>
          </div>
        </div>
      </Panel>

      {shared.length > 0 && (
        <div style={{ marginTop: 10, fontSize: 12, color: t.ink2, background: t.deepSoft, border: `1px solid ${t.rule}`, borderRadius: 4, padding: "8px 12px" }}>
          This schedule covers {shared.length} package{shared.length > 1 ? "s" : ""} billed together — {shared.map((x) => x.name).join(", ")}. Each keeps its own stage checklist; only the billing is common. Switch a package to separate billing under Setup if that changes.
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <Panel title="Payment stages as per RFP"
          note="Your schedule of payment straight from the RFP. Amount calculates from the percentage against the agreement value. Status follows the RA bills automatically — an item claimed on a bill shows Claimed, and Received once that bill is paid, with the share shown. Set the rest yourself while it is still unclaimed."
          right={
            <div style={{ display: "flex", gap: 6 }}>
              <button style={btn} onClick={applyTemplate}>Load standard template</button>
              <button style={btnPrimary} onClick={addMilestone}>Add stage</button>
            </div>
          }>
          {!list.length && <div style={{ fontSize: 13, color: t.ink3 }}>No payment stages set yet for this project.</div>}
          {list.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
                  <th style={{ padding: "6px 8px", width: 70 }}>Item no.</th>
                  <th style={{ padding: "6px 8px" }}>Type of payment stage</th>
                  <th style={{ padding: "6px 8px", width: 86 }}>% as per RFP</th>
                  <th style={{ padding: "6px 8px", width: 150 }}>Amount</th>
                  <th style={{ padding: "6px 8px", width: 140 }}>Status</th>
                  <th style={{ padding: "6px 8px", width: 150 }}>Reports linked</th>
                  <th style={{ padding: "6px 8px", width: 50 }} />
                </tr></thead>
                <tbody>
                  {list.map((m, i) => {
                    const amt = amountOf(m);
                    const { ready, pending } = readiness(m);
                    const cs = claimStateOf(p, catalog, raList, m.id);
                    const billed = cs.claimedPct > 0.001;
                    const tone = m.state === "Received" ? [t.green, t.greenSoft] : m.state === "Claimed" ? [t.blue, t.blueSoft] : m.state === "Planning" ? [t.amber, t.amberSoft] : [t.ink3, "#F0F1EE"];
                    return (
                      <tr key={m.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                        <td style={{ padding: 4 }}><input value={m.item || String(i + 1)} onChange={(e) => patch(m.id, { item: e.target.value })} style={{ ...sm, textAlign: "center" }} /></td>
                        <td style={{ padding: 4 }}><input value={m.name} placeholder="e.g. On approval of Final Inception Report" onChange={(e) => patch(m.id, { name: e.target.value })} style={sm} /></td>
                        <td style={{ padding: 4 }}><input type="number" value={m.pct ?? ""} onChange={(e) => patch(m.id, { pct: e.target.value, amt: "" })} style={{ ...sm, textAlign: "center" }} /></td>
                        <td style={{ padding: "6px 8px", fontVariantNumeric: "tabular-nums" }}>
                          {amt ? money(amt) : <span style={{ color: t.ink3 }}>—</span>}
                          {amt && taxPct ? <div style={{ fontSize: 10.5, color: t.ink3 }}>{money(amt * (1 + taxPct / 100))} with GST</div> : null}
                        </td>
                        <td style={{ padding: 4 }}>
                          <ClaimBreakdown itemPct={Number(m.pct) || 0} claimed={cs.claimed} received={cs.received}
                            stage={m} onPlan={(o) => patch(m.id, o)} />
                        </td>
                        <td style={{ padding: "4px 8px" }}>
                          <button style={{ ...btn, fontSize: 11, padding: "3px 8px" }} onClick={() => setPicker(m.id)}>
                            {(m.linked || []).length ? `${(m.linked || []).length} linked` : "link"}
                          </button>
                          {(m.linked || []).length ? (ready
                            ? <Pill fg={t.green} bg={t.greenSoft}>ready</Pill>
                            : <Pill fg={t.amber} bg={t.amberSoft}>{pending.length} pending</Pill>) : null}
                        </td>
                        <td style={{ padding: 4, textAlign: "right" }}>
                          <button style={{ ...btn, color: t.red, padding: "3px 7px" }} onClick={() => setList(list.filter((x) => x.id !== m.id))}>×</button></td>
                      </tr>
                    );
                  })}
                  <tr style={{ borderTop: `2px solid ${t.rule}`, fontWeight: 700 }}>
                    <td style={{ padding: 8 }} colSpan={2}>Total</td>
                    <td style={{ padding: 8, textAlign: "center" }}>{list.reduce((s, m) => s + (Number(m.pct) || 0), 0)}%</td>
                    <td style={{ padding: 8, fontVariantNumeric: "tabular-nums" }}>{money(list.reduce((s, m) => s + amountOf(m), 0))}</td>
                    <td colSpan={3} />
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>

      <div style={{ marginTop: 16 }}>
        <Excess p={p} taxPct={taxPct} team={team} lib={lib} ax={ax} onPatch={upd}
          claim={(sid) => claimStateOf(p, catalog, raList, sid)}
          onPick={(xid, sid, linked) => setXPicker({ xid, sid, linked })} />
      </div>

      <div style={{ marginTop: 16 }}>
        <EotPanel p={p} onPatch={upd} />
      </div>

      {xPicker && (
        <TaskPicker lib={lib} extras={extrasOf(p)} selected={xPicker.linked}
          onClose={() => setXPicker(null)}
          onSave={(sel) => {
            upd({ excess: (p.excess || []).map((x) => x.id !== xPicker.xid ? x
              : { ...x, payStages: (x.payStages || []).map((s) => (s.id === xPicker.sid ? { ...s, linked: sel } : s)) }) });
            setXPicker(null);
          }} />
      )}

      {picker && (
        <TaskPicker lib={lib} extras={extrasOf(p)} selected={(list.find((m) => m.id === picker) || {}).linked || []}
          onClose={() => setPicker(null)}
          onSave={(sel) => { patch(picker, { linked: sel }); setPicker(null); }} />
      )}
    </div>
  );
}

const EXCESS_STATES = ["Proposal under preparation", "Submitted to client", "Approved"];
const EXCESS_STAGES = [
  "Preparation of excess proposal",
  "Submission of proposal to client",
  "Scrutiny / technical sanction",
  "Approval of excess amount",
  "Submission of excess bill",
  "Payment received",
];

function EotPanel({ p, onPatch }) {
  const list = p.eots || [];
  const base = baseCompletion(p);
  const set = (next) => onPatch({ eots: next });
  const patch = (id, o) => set(list.map((x) => (x.id === id ? { ...x, ...o } : x)));
  const add = () => set([...list, { id: uid("e"), no: `EOT-${list.length + 1}`, days: "", newDate: "", appliedOn: "", approvedOn: "", pendingWith: "", remark: "" }]);
  let running = base;
  const upto = list.map((e) => {
    if (!e.approvedOn) return "";
    if (e.newDate) { if (e.newDate > running) running = e.newDate; }
    else if (e.days) running = addDays(running, Number(e.days));
    return running;
  });
  return (
    <Panel title="Extension of time"
      note="Each EOT you apply for, in order. An approved EOT pushes the stipulated completion date out — by days, or to a specific date if the client granted one. While an EOT is applied but not approved, the reminder says approval is awaited instead of asking you to start a proposal."
      right={<button style={btnPrimary} onClick={add}>Add EOT</button>}>
      <div style={{ fontSize: 12, color: t.ink2, marginBottom: 10 }}>
        Original completion as per agreement: <b style={{ fontVariantNumeric: "tabular-nums" }}>{base ? fmt(base) : "— set the LOA date and duration above"}</b>
      </div>
      {!list.length && <div style={{ fontSize: 13, color: t.ink3 }}>No extension applied for yet.</div>}
      {list.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
              <th style={{ padding: "6px 8px", width: 90 }}>No.</th>
              <th style={{ padding: "6px 8px", width: 120 }}>Applied on</th>
              <th style={{ padding: "6px 8px", width: 120 }}>Approved on</th>
              <th style={{ padding: "6px 8px", width: 96 }}>Days</th>
              <th style={{ padding: "6px 8px", width: 130 }}>or revised date</th>
              <th style={{ padding: "6px 8px", width: 150 }}>Completion after this</th>
              <th style={{ padding: "6px 8px", width: 140 }}>Pending with</th>
              <th style={{ padding: "6px 8px" }}>Remark</th>
              <th style={{ padding: "6px 8px", width: 60 }} />
            </tr></thead>
            <tbody>
              {list.map((e, i) => (
                <tr key={e.id} style={{ borderTop: `1px solid ${t.rule}`, background: e.approvedOn ? t.greenSoft + "55" : "transparent" }}>
                  <td style={{ padding: 4 }}><input value={e.no || ""} onChange={(ev) => patch(e.id, { no: ev.target.value })} style={sm} /></td>
                  <td style={{ padding: 4 }}><input type="date" value={e.appliedOn || ""} onChange={(ev) => patch(e.id, { appliedOn: ev.target.value })} style={sm} /></td>
                  <td style={{ padding: 4 }}><input type="date" value={e.approvedOn || ""} onChange={(ev) => patch(e.id, { approvedOn: ev.target.value })} style={sm} /></td>
                  <td style={{ padding: 4 }}><input type="number" value={e.days ?? ""} placeholder="90" onChange={(ev) => patch(e.id, { days: ev.target.value })} style={{ ...sm, textAlign: "center" }} /></td>
                  <td style={{ padding: 4 }}><input type="date" value={e.newDate || ""} onChange={(ev) => patch(e.id, { newDate: ev.target.value })} style={sm} /></td>
                  <td style={{ padding: "6px 8px", fontVariantNumeric: "tabular-nums" }}>
                    {e.approvedOn ? <b>{fmt(upto[i])}</b> : <Pill fg={t.amber} bg={t.amberSoft}>{e.appliedOn ? "approval awaited" : "not applied yet"}</Pill>}
                  </td>
                  <td style={{ padding: 4 }}><input value={e.pendingWith || ""} placeholder="NHAI RO, PIU…" onChange={(ev) => patch(e.id, { pendingWith: ev.target.value })} style={sm} /></td>
                  <td style={{ padding: 4 }}><input value={e.remark || ""} placeholder="letter no., reason" onChange={(ev) => patch(e.id, { remark: ev.target.value })} style={sm} /></td>
                  <td style={{ padding: 4, textAlign: "right" }}><button style={{ ...btn, color: t.red }} onClick={() => set(list.filter((x) => x.id !== e.id))}>×</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

function Excess({ p, taxPct, team, lib, ax, onPatch, onPick, claim }) {
  const list = p.excess || [];
  const [open, setOpen] = useState(null);
  const set = (next) => onPatch({ excess: next });
  const patch = (id, o) => set(list.map((x) => (x.id === id ? { ...x, ...o } : x)));
  const total = list.reduce((s, x) => s + (Number(x.approvedAmt) || Number(x.amount) || 0), 0);
  const got = list.filter((x) => x.state === "Approved").reduce((s, x) => s + (Number(x.approvedAmt) || Number(x.amount) || 0), 0);
  const addItem = () => {
    const it = { id: uid("x"), desc: "", amount: "", approvedAmt: "", state: "Proposal under preparation", pendingWith: "", remark: "", payStages: [] };
    set([...list, it]);
    setOpen(it.id);
  };

  return (
    <Panel title="Excess and extra items"
      note="Work beyond the agreement. Claim the whole amount first at the approved rate or quotation; once it is sanctioned, break it into payment stages the same way as the RFP schedule and link the reports each stage depends on."
      right={<button style={btnPrimary} onClick={addItem}>Add excess item</button>}>
      {!list.length && <div style={{ fontSize: 13, color: t.ink3 }}>No excess items recorded for this project.</div>}

      {list.map((x) => {
        const amt = Number(x.approvedAmt) || Number(x.amount) || 0;
        const stages = x.payStages || [];
        const claimedN = stages.filter((s) => s.state === "Claimed" || s.state === "Received").length;
        const tone = x.state === "Approved" ? [t.green, t.greenSoft] : x.state === "Submitted to client" ? [t.blue, t.blueSoft] : [t.ink3, "#F0F1EE"];
        const isOpenItem = open === x.id;
        return (
          <div key={x.id} style={{ border: `1px solid ${t.rule}`, borderLeft: `3px solid ${tone[0]}`, borderRadius: 4, padding: 10, marginBottom: 10 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
              <div style={{ flex: "2 1 240px" }}>
                <Fld label="Description of extra work"><input value={x.desc} placeholder="e.g. Pillar marking, additional 12 km" onChange={(e) => patch(x.id, { desc: e.target.value })} style={inputStyle} /></Fld>
              </div>
              <Fld label="Claimed amount excl. GST" w={140}><input type="number" value={x.amount ?? ""} onChange={(e) => patch(x.id, { amount: e.target.value })} style={{ ...inputStyle, textAlign: "right" }} /></Fld>
              <Fld label="Proposal prepared on" w={138}><input type="date" value={x.proposedOn || ""} onChange={(e) => patch(x.id, { proposedOn: e.target.value })} style={inputStyle} /></Fld>
              <Fld label="Approved amount" w={130}><input type="number" value={x.approvedAmt ?? ""} placeholder="after sanction" onChange={(e) => patch(x.id, { approvedAmt: e.target.value })} style={{ ...inputStyle, textAlign: "right" }} /></Fld>
              <Fld label="Approved on" w={138}><input type="date" value={x.approvedOn || ""} onChange={(e) => patch(x.id, { approvedOn: e.target.value })} style={inputStyle} /></Fld>
              {x.state === "Approved" ? (
                <>
                  <div style={{ paddingBottom: 7 }}>
                    <Pill fg={t.green} bg={t.greenSoft}>Approved</Pill>
                    <button style={{ ...btn, marginLeft: 6, fontSize: 11, padding: "2px 7px" }} onClick={() => patch(x.id, { state: "Submitted to client" })}>undo</button>
                  </div>
                  <Fld label="Work order no." w={150}><input value={x.woNo || ""} onChange={(e) => patch(x.id, { woNo: e.target.value })} style={inputStyle} /></Fld>
                  <Fld label="Work order date" w={140}><input type="date" value={x.woDate || ""} onChange={(e) => patch(x.id, { woDate: e.target.value })} style={inputStyle} /></Fld>
                </>
              ) : (
                <>
                  <Fld label="Overall status" w={190}>
                    <select value={x.state} onChange={(e) => patch(x.id, { state: e.target.value })} style={{ ...inputStyle, color: tone[0], background: tone[1], fontWeight: 600 }}>
                      {EXCESS_STATES.map((s) => <option key={s} value={s}>{s}</option>)}</select></Fld>
                  <Fld label="Pending with" w={150}><input value={x.pendingWith || ""} placeholder="EE office, NHAI RO…" onChange={(e) => patch(x.id, { pendingWith: e.target.value })} style={inputStyle} /></Fld>
                </>
              )}
              <Fld label="Remark" w={170}><input value={x.remark || ""} onChange={(e) => patch(x.id, { remark: e.target.value })} style={inputStyle} /></Fld>
              <ConfirmButton label="×" style={{ marginBottom: 1, padding: "6px 9px" }} confirmLabel="Delete?" onConfirm={() => set(list.filter((y) => y.id !== x.id))} />
            </div>

            <div style={{ marginTop: 8, borderTop: `1px solid ${t.rule}`, paddingTop: 8, display: "flex", alignItems: "center", gap: 10 }}>
              <button style={{ ...btn, fontWeight: 600 }} onClick={() => setOpen(isOpenItem ? null : x.id)}>
                {isOpenItem ? "Hide payment stages ▴" : "Payment stages ▾"}
              </button>
              {stages.length
                ? <Pill fg={claimedN === stages.length ? t.green : t.ink2} bg={claimedN === stages.length ? t.greenSoft : "#F0F1EE"}>{claimedN}/{stages.length} claimed</Pill>
                : <span style={{ fontSize: 11.5, color: t.ink3 }}>no payment split set yet</span>}
              <span style={{ marginLeft: "auto", fontSize: 12, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                {amt ? money(amt) : ""}{amt && taxPct ? ` · ${money(amt * (1 + taxPct / 100))} with GST` : ""}
              </span>
            </div>

            {isOpenItem && (
              <ExcessPayStages x={x} p={p} taxPct={taxPct} lib={lib} ax={ax} onPick={onPick} claim={claim}
                onChange={(next) => patch(x.id, { payStages: next })} />
            )}
          </div>
        );
      })}

      {list.length > 0 && (
        <div style={{ borderTop: `2px solid ${t.rule}`, paddingTop: 10, display: "flex", gap: 20, fontSize: 13 }}>
          <span><b>Total excess</b> {money(total)}</span>
          <span style={{ color: t.ink2 }}>{got ? `${money(got)} approved · ${money(total - got)} awaiting approval` : `${money(total)} awaiting approval`}</span>
        </div>
      )}
    </Panel>
  );
}

const EXCESS_PAY_DEFAULT = [
  { name: "On approval of excess proposal", pct: 50 },
  { name: "On submission of deliverable", pct: 30 },
  { name: "On acceptance / closure", pct: 20 },
];
function ExcessPayStages({ x, p, taxPct, lib, ax, onPick, onChange, claim }) {
  const base = Number(x.approvedAmt) || Number(x.amount) || 0;
  const list = x.payStages || [];
  const patch = (id, o) => onChange(list.map((s) => (s.id === id ? { ...s, ...o } : s)));
  const amtOf = (s) => (s.amount ? Number(s.amount) : (base * (Number(s.pct) || 0)) / 100);
  return (
    <div style={{ marginTop: 10, border: `1px solid ${t.rule}`, borderRadius: 3, padding: 10, background: "#FAFBFA" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, fontWeight: 700 }}>Payment stages for this excess item</span>
        <span style={{ fontSize: 11, color: t.ink3 }}>on {Number(x.approvedAmt) ? "approved" : "claimed"} amount {money(base)}</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {!list.length && <button style={btn} onClick={() => onChange(EXCESS_PAY_DEFAULT.map((d, i) => ({ id: uid("ep"), item: String(i + 1), name: d.name, pct: d.pct, amount: "", state: "Not due" })))}>Load default split</button>}
          <button style={btn} onClick={() => onChange([...list, { id: uid("ep"), item: String(list.length + 1), name: "", pct: "", amount: "", state: "Not due" }])}>Add stage</button>
        </div>
      </div>
      {!list.length && <div style={{ fontSize: 12, color: t.ink3 }}>No payment split set. Once the excess is approved, break it into the stages you will claim against.</div>}
      {list.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
          <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
            <th style={{ padding: "4px 6px", width: 54 }}>Item</th>
            <th style={{ padding: "4px 6px" }}>Type of payment stage</th>
            <th style={{ padding: "4px 6px", width: 74 }}>%</th>
            <th style={{ padding: "4px 6px", width: 136 }}>Amount</th>
            <th style={{ padding: "4px 6px", width: 128 }}>Status</th>
            <th style={{ padding: "4px 6px", width: 140 }}>Reports linked</th>
            <th style={{ padding: "4px 6px", width: 44 }} />
          </tr></thead>
          <tbody>
            {list.map((s) => {
              const cs = claim ? claim(s.id) : null;
              return (
                <tr key={s.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                  <td style={{ padding: 3 }}><input value={s.item || ""} onChange={(e) => patch(s.id, { item: e.target.value })} style={{ ...sm, textAlign: "center" }} /></td>
                  <td style={{ padding: 3 }}><input value={s.name || ""} onChange={(e) => patch(s.id, { name: e.target.value })} style={sm} /></td>
                  <td style={{ padding: 3 }}><input type="number" value={s.pct ?? ""} onChange={(e) => patch(s.id, { pct: e.target.value })} style={{ ...sm, textAlign: "center" }} /></td>
                  <td style={{ padding: "5px 6px", fontVariantNumeric: "tabular-nums" }}>
                    {money(amtOf(s))}
                    {taxPct ? <div style={{ fontSize: 10, color: t.ink3 }}>{money(amtOf(s) * (1 + taxPct / 100))} w/ GST</div> : null}
                  </td>
                  <td style={{ padding: 3 }}>
                    <ClaimBreakdown itemPct={Number(s.pct) || 0} claimed={cs ? cs.claimed : 0} received={cs ? cs.received : 0}
                      stage={s} onPlan={(o) => patch(s.id, o)} />
                  </td>
                  <td style={{ padding: "3px 6px" }}>
                    <button style={{ ...btn, fontSize: 11, padding: "3px 8px" }} onClick={() => onPick(x.id, s.id, s.linked || [])}>
                      {(s.linked || []).length ? `${(s.linked || []).length} linked` : "link"}
                    </button>
                    {(s.linked || []).length ? (
                      (s.linked || []).every((tid) => DONE((ax(p.id, tid).status) || ""))
                        ? <Pill fg={t.green} bg={t.greenSoft}>ready</Pill>
                        : <Pill fg={t.amber} bg={t.amberSoft}>{(s.linked || []).filter((tid) => !DONE((ax(p.id, tid).status) || "")).length} pending</Pill>
                    ) : null}
                  </td>
                  <td style={{ padding: 3, textAlign: "right" }}><button style={{ ...btn, color: t.red, padding: "2px 6px" }} onClick={() => onChange(list.filter((y) => y.id !== s.id))}>×</button></td>
                </tr>
              );
            })}
            <tr style={{ borderTop: `2px solid ${t.rule}`, fontWeight: 700 }}>
              <td style={{ padding: "5px 6px" }} colSpan={2}>Total</td>
              <td style={{ padding: "5px 6px", textAlign: "center" }}>{list.reduce((s2, s) => s2 + (Number(s.pct) || 0), 0)}%</td>
              <td style={{ padding: "5px 6px", fontVariantNumeric: "tabular-nums" }}>{money(list.reduce((s2, s) => s2 + amtOf(s), 0))}</td>
              <td colSpan={3} />
            </tr>
          </tbody>
        </table>
      )}
    </div>
  );
}
function Fld({ label, w, children }) {
  return (
    <label style={{ fontSize: 11, color: t.ink3, width: w }}>
      <span style={{ display: "block", marginBottom: 4 }}>{label}</span>
      {children}
    </label>
  );
}
const bgItems = (v) => {
  if (!v) return [];
  if (Array.isArray(v.items)) return v.items;
  const out = (v.past || []).map((h, i) => ({ id: `old${i}`, bank: h.bank, no: h.no, issued: h.issued, valid: h.valid, amount: h.amount, returned: h.returned || "" }));
  if (v.bank || v.no || v.valid || v.amount) out.push({ id: "cur", bank: v.bank, no: v.no, issued: v.issued, valid: v.valid, amount: v.amount, returned: v.returned || "" });
  return out;
};
const bgActive = (items) => {
  const live = items.filter((x) => !x.returned && x.valid);
  if (!live.length) return null;
  return live.reduce((a, b) => (a.valid > b.valid ? a : b));
};

function Securities({ p, onPatch }) {
  const bg = p.bg || {};
  const set = (k, next) => onPatch({ bg: { ...bg, [k]: { items: next } } });
  const rowsOf = (k) => bgItems(bg[k]).slice().sort((a, b) => String(b.valid || "").localeCompare(String(a.valid || "")));
  const patchRow = (k, id, o) => set(k, rowsOf(k).map((r) => (r.id === id ? { ...r, ...o } : r)));
  const addRow = (k, from) => {
    const src2 = from || {};
    set(k, [{ id: uid("g"), bank: src2.bank || "", no: "", issued: "", valid: "", amount: src2.amount || "", returned: "" }, ...rowsOf(k)]);
  };
  const delRow = (k, id) => set(k, rowsOf(k).filter((r) => r.id !== id));

  return (
    <Panel title="Bank guarantees and deposits"
      note="EMD, performance security and additional performance security. Anything within 15 days of expiry is flagged here and pops up as a reminder. Every instrument stays on the list — press Renew to add the replacement above it, pre-filled with the same bank and amount so you only change what differs.">
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
            <th style={{ padding: "6px 8px", width: 200 }}>Security</th>
            <th style={{ padding: "6px 8px", width: 156 }}>Bank</th>
            <th style={{ padding: "6px 8px", width: 138 }}>BG / instrument no.</th>
            <th style={{ padding: "6px 8px", width: 124 }}>Issued date</th>
            <th style={{ padding: "6px 8px", width: 124 }}>Valid upto</th>
            <th style={{ padding: "6px 8px", width: 120 }}>Amount (₹)</th>
            <th style={{ padding: "6px 8px", width: 124 }}>Returned on</th>
            <th style={{ padding: "6px 8px" }}>Status</th>
          </tr></thead>
          <tbody>
            {SECURITIES.map(([k, label, renewable]) => {
              const rows = rowsOf(k);
              const live = rows.filter((r) => !r.returned);
              return (
                <React.Fragment key={k}>
                  {(rows.length ? rows : [null]).map((r, i) => {
                    const d = r && r.valid ? days(r.valid) : null;
                    const superseded = r && !r.returned && live.length > 1 && live.indexOf(r) > 0;
                    return (
                      <tr key={r ? r.id : "empty"} style={{ borderTop: i === 0 ? `2px solid ${t.rule}` : `1px solid ${t.rule}`, background: r && r.returned ? "#FAFBFA" : "transparent", opacity: r && r.returned ? 0.65 : 1 }}>
                        <td style={{ padding: "6px 8px", verticalAlign: "top" }}>
                          {i === 0 ? <b>{label}</b> : <span style={{ color: t.ink3, fontSize: 12 }}>↳ earlier instrument</span>}
                        </td>
                        {r ? (
                          <>
                            <td style={{ padding: 4 }}><input value={r.bank || ""} placeholder="e.g. Bank of Baroda" onChange={(e) => patchRow(k, r.id, { bank: e.target.value })} style={sm} /></td>
                            <td style={{ padding: 4 }}><input value={r.no || ""} onChange={(e) => patchRow(k, r.id, { no: e.target.value })} style={sm} /></td>
                            <td style={{ padding: 4 }}><input type="date" value={r.issued || ""} onChange={(e) => patchRow(k, r.id, { issued: e.target.value })} style={sm} /></td>
                            <td style={{ padding: 4 }}><input type="date" value={r.valid || ""} onChange={(e) => patchRow(k, r.id, { valid: e.target.value })} style={sm} /></td>
                            <td style={{ padding: 4 }}><input type="number" value={r.amount ?? ""} onChange={(e) => patchRow(k, r.id, { amount: e.target.value })} style={{ ...sm, textAlign: "right" }} /></td>
                            <td style={{ padding: 4 }}><input type="date" value={r.returned || ""} onChange={(e) => patchRow(k, r.id, { returned: e.target.value })} style={sm} /></td>
                            <td style={{ padding: "6px 8px" }}>
                              <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                                {r.returned ? <Pill fg={t.ink3} bg="#F0F1EE">closed</Pill>
                                  : d === null ? <span style={{ color: t.ink3, fontSize: 12 }}>—</span>
                                  : d < 0 ? <Pill fg={t.red} bg={t.redSoft}>expired {Math.abs(d)}d ago</Pill>
                                  : d <= BG_WARN_DAYS ? <Pill fg={t.amber} bg={t.amberSoft}>{renewable ? `renew — ${d}d left` : `expires in ${d}d`}</Pill>
                                  : <Pill fg={t.green} bg={t.greenSoft}>valid {d}d</Pill>}
                                {superseded && <Pill fg={t.ink3} bg="#F0F1EE">superseded</Pill>}
                                {renewable && i === 0 && <button style={{ ...btn, fontSize: 11, padding: "3px 8px" }} onClick={() => addRow(k, r)}>Renew</button>}
                                <button style={{ ...btn, fontSize: 11, padding: "3px 7px", color: t.red }} onClick={() => delRow(k, r.id)}>×</button>
                              </div>
                            </td>
                          </>
                        ) : (
                          <td colSpan={7} style={{ padding: "6px 8px" }}>
                            <button style={btn} onClick={() => addRow(k)}>Add {label}</button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function TaskPicker({ lib, extras, selected, onClose, onSave }) {
  const assignable = (x) => !hasKids(lib.tasks, x.id);
  const [sel, setSel] = useState(selected);
  const [q, setQ] = useState("");
  const toggle = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
  const match = (x) => !q || x.name.toLowerCase().includes(q.toLowerCase());
  return (
    <Modal title="Reports and activities required for this claim" onClose={onClose}>
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. inception, alignment, DPR" style={{ ...inputStyle, marginBottom: 10 }} />
      <div style={{ maxHeight: 380, overflowY: "auto", border: `1px solid ${t.rule}`, borderRadius: 3, padding: 8 }}>
        {(extras || []).filter(match).length > 0 && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: t.deep, marginBottom: 4 }}>9 · Excess and extra activities</div>
            {(extras || []).filter(match).map((x) => (
              <label key={x.id} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12.5, padding: "3px 0" }}>
                <input type="checkbox" checked={sel.includes(x.id)} onChange={() => toggle(x.id)} style={{ marginTop: 3 }} />
                <span><b style={{ color: t.ink3, fontWeight: 600 }}>{x.code}</b> {x.name || "(unnamed)"}</span>
              </label>
            ))}
          </div>
        )}
        {lib.stages.map((s) => {
          const rows = lib.tasks.filter((x) => x.stage === s.id && match(x) && assignable(x));
          if (!rows.length) return null;
          return (
            <div key={s.id} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: t.deep, marginBottom: 4 }}>{s.no} · {s.name}</div>
              {rows.map((x) => (
                <label key={x.id} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12.5, padding: "3px 0", paddingLeft: x.parent ? 18 : 0 }}>
                  <input type="checkbox" checked={sel.includes(x.id)} onChange={() => toggle(x.id)} style={{ marginTop: 3 }} />
                  <span><b style={{ color: t.ink3, fontWeight: 600 }}>{x.code}</b> {x.name}</span>
                </label>
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
        <button style={btnPrimary} onClick={() => onSave(sel)}>Save {sel.length} selected</button>
        <button style={btn} onClick={onClose}>Cancel</button>
      </div>
    </Modal>
  );
}




/* ---------- site visits & project meetings ---------- */
const VISIT_KINDS = ["Site visit", "Reconnaissance survey", "Project meeting", "Client meeting", "Joint inspection", "Public consultation"];
function Visits({ projects, meetings, setMeetings, team, me, focus, setFocus }) {
  const ownVisit = (m) => !me || m.by === me || hasName(m.attendees, me);
  const pid = focus || "";
  const setPid = setFocus;
  const [edit, setEdit] = useState(null);
  const all = [];
  projects.forEach((p) => (meetings[p.id] || []).forEach((m) => { if (ownVisit(m)) all.push({ p, m }); }));
  const rows = all.filter((x) => (pid ? x.p.id === pid : true)).sort((a, b) => (b.m.date || "").localeCompare(a.m.date || ""));
  const pendingMom = all.filter((x) => !x.m.momSubmitted);

  const setFor = (p, next) => setMeetings({ ...meetings, [p.id]: next });
  const patch = (p, id, o) => setFor(p, (meetings[p.id] || []).map((m) => (m.id === id ? { ...m, ...o } : m)));
  const add = () => {
    const target = projects.find((x) => x.id === pid) || projects[0];
    if (!target) return;
    const rec = { id: uid("v"), kind: "Site visit", date: todayISO(), attendees: me || "", by: me || "", purpose: "", place: "", momSubmitted: "", letterNo: "", remark: "" };
    setFor(target, [...(meetings[target.id] || []), rec]);
    setEdit({ pid: target.id, id: rec.id });
  };
  const current = edit ? (meetings[edit.pid] || []).find((m) => m.id === edit.id) : null;
  const currentP = edit ? projects.find((x) => x.id === edit.pid) : null;

  return (
    <div>
      <Panel title="Site visits and meetings"
        note="A record of every visit, reconnaissance survey and meeting — who attended, why, and whether the minutes have gone to the client. Anything without minutes submitted stays in the opening reminder."
        right={
          <div style={{ display: "flex", gap: 6 }}>
            <select value={pid} onChange={(e) => setPid(e.target.value)} style={{ ...inputStyle, width: 250 }}>
              <option value="">All projects</option>
              {projects.map((x) => <option key={x.id} value={x.id}>{pLabel(x, projects)}</option>)}
            </select>
            <button style={btnPrimary} onClick={add}>Record a visit</button>
          </div>
        }>
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap", marginBottom: 12 }}>
          <Stat label="Records" value={rows.length} />
          <Stat label="Minutes pending" value={pendingMom.length} tone={pendingMom.length ? t.amber : t.green} />
        </div>
        {!rows.length && <div style={{ fontSize: 13, color: t.ink3 }}>Nothing recorded yet.</div>}
        {rows.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
                <th style={{ padding: "6px 8px", width: 40 }}>Sr.</th>
                <th style={{ padding: "6px 8px", width: 110 }}>Date</th>
                <th style={{ padding: "6px 8px", width: 150 }}>Project</th>
                <th style={{ padding: "6px 8px", width: 140 }}>Type</th>
                <th style={{ padding: "6px 8px" }}>Purpose</th>
                <th style={{ padding: "6px 8px", width: 200 }}>Attendees</th>
                <th style={{ padding: "6px 8px", width: 170 }}>Minutes of meeting</th>
                <th style={{ padding: "6px 8px", width: 60 }} />
              </tr></thead>
              <tbody>
                {rows.map(({ p, m }, si) => (
                  <tr key={m.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                    <td style={{ padding: "6px 8px", color: t.ink3, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{si + 1}</td>
                    <td style={{ padding: "6px 8px", fontVariantNumeric: "tabular-nums" }}>{fmt(m.date)}</td>
                    <td style={{ padding: "6px 8px", fontSize: 12 }}>{pName(p)}</td>
                    <td style={{ padding: "6px 8px", fontSize: 12 }}>{m.kind}</td>
                    <td style={{ padding: "6px 8px" }}>{m.purpose || <span style={{ color: t.ink3 }}>—</span>}</td>
                    <td style={{ padding: "6px 8px", fontSize: 12, color: t.ink2 }}>{m.attendees || "—"}</td>
                    <td style={{ padding: "6px 8px" }}>
                      {m.momSubmitted
                        ? <Pill fg={t.green} bg={t.greenSoft}>sent {fmt(m.momSubmitted)}{m.letterNo ? ` · ${m.letterNo}` : ""}</Pill>
                        : <Pill fg={t.amber} bg={t.amberSoft}>not submitted</Pill>}
                    </td>
                    <td style={{ padding: 4, textAlign: "right" }}>
                      <button style={btn} onClick={() => setEdit({ pid: p.id, id: m.id })}>Open</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {current && currentP && (
        <Modal title={`${currentP.name} — ${current.kind}`} onClose={() => setEdit(null)} width={560}>
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", gap: 10 }}>
              <label style={{ fontSize: 11, color: t.ink3, flex: 1 }}>Type
                <select value={current.kind} onChange={(e) => patch(currentP, current.id, { kind: e.target.value })} style={{ ...inputStyle, marginTop: 4 }}>
                  {VISIT_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
              <label style={{ fontSize: 11, color: t.ink3, width: 150 }}>Date
                <input type="date" value={current.date || ""} onChange={(e) => patch(currentP, current.id, { date: e.target.value })} style={{ ...inputStyle, marginTop: 4 }} /></label>
            </div>
            <label style={{ fontSize: 11, color: t.ink3 }}>Place / chainage
              <input value={current.place || ""} placeholder="km 12+000 to 18+400, or client office" onChange={(e) => patch(currentP, current.id, { place: e.target.value })} style={{ ...inputStyle, marginTop: 4 }} /></label>
            <label style={{ fontSize: 11, color: t.ink3 }}>Purpose
              <input value={current.purpose || ""} placeholder="alignment finalisation, utility joint survey…" onChange={(e) => patch(currentP, current.id, { purpose: e.target.value })} style={{ ...inputStyle, marginTop: 4 }} /></label>
            <label style={{ fontSize: 11, color: t.ink3 }}>Attendees
              <textarea rows={3} value={current.attendees || ""} placeholder="Names from your team and the client side, one line or comma separated" onChange={(e) => patch(currentP, current.id, { attendees: e.target.value })} style={{ ...inputStyle, marginTop: 4, resize: "vertical" }} /></label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {team.map((m) => (
                <button key={m} style={{ ...btn, fontSize: 11, padding: "3px 8px" }}
                  onClick={() => patch(currentP, current.id, { attendees: current.attendees ? `${current.attendees}, ${m}` : m })}>+ {m}</button>
              ))}
            </div>
            <div style={{ borderTop: `1px solid ${t.rule}`, paddingTop: 10, display: "flex", gap: 10, alignItems: "flex-end" }}>
              <label style={{ fontSize: 11, color: t.ink3, width: 160 }}>Minutes submitted on
                <input type="date" value={current.momSubmitted || ""} onChange={(e) => patch(currentP, current.id, { momSubmitted: e.target.value })} style={{ ...inputStyle, marginTop: 4 }} /></label>
              <label style={{ fontSize: 11, color: t.ink3, flex: 1 }}>Letter no.
                <input value={current.letterNo || ""} onChange={(e) => patch(currentP, current.id, { letterNo: e.target.value })} style={{ ...inputStyle, marginTop: 4 }} /></label>
              <button style={btnPrimary} onClick={() => patch(currentP, current.id, { momSubmitted: todayISO() })}>Sent today</button>
            </div>
            <label style={{ fontSize: 11, color: t.ink3 }}>Remarks / decisions taken
              <textarea rows={3} value={current.remark || ""} onChange={(e) => patch(currentP, current.id, { remark: e.target.value })} style={{ ...inputStyle, marginTop: 4, resize: "vertical" }} /></label>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={btn} onClick={() => setEdit(null)}>Done</button>
              <ConfirmButton label="Delete record" style={{ marginLeft: "auto" }}
                onConfirm={() => { setFor(currentP, (meetings[currentP.id] || []).filter((x) => x.id !== current.id)); setEdit(null); }} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------- RA bill claims ---------- */
const raLines = (r) => (r.items && r.items.length ? r.items : (r.itemId ? [{ id: "l0", itemId: r.itemId, pct: r.pct, amount: r.amount }] : []));
const stageBase = (p, m) => (!m ? 0 : m.amt ? Number(m.amt) : ((Number(p.contractValue) || 0) * (Number(m.pct) || 0)) / 100);
// A line's pct is the share of the whole contract, matching the RFP column.
// Lines written before this change stored a share of the item, and carry no v flag.
// Everything a bill can be raised against: the RFP schedule, plus payment stages
// on excess items once they are approved.
const catalogFor = (p, bills) => {
  const out = [];
  (bills[p.id] || []).forEach((m, i) => out.push({
    id: m.id, kind: "schedule", item: m.item || String(i + 1), name: m.name || "(unnamed)",
    pct: Number(m.pct) || 0, base: stageBase(p, m), group: "RFP schedule", src: m,
  }));
  (p.excess || []).forEach((x) => {
    const xAmt = Number(x.approvedAmt) || Number(x.amount) || 0;
    (x.payStages || []).forEach((s, j) => out.push({
      id: s.id, kind: "excess", item: s.item || String(j + 1), name: s.name || "(unnamed)",
      pct: Number(s.pct) || 0, base: s.amount ? Number(s.amount) : (xAmt * (Number(s.pct) || 0)) / 100,
      group: x.desc || "Excess item", approved: x.state === "Approved", src: s,
    }));
  });
  return out;
};
const lineContractPct = (catalog, ln) => {
  const m = (catalog || []).find((x) => x.id === ln.itemId);
  const itemPct = Number(m && m.pct) || 0;
  if (ln.pct === "" || ln.pct === undefined || ln.pct === null) return itemPct;
  return ln.v === 2 ? Number(ln.pct) || 0 : (itemPct * (Number(ln.pct) || 0)) / 100;
};
const lineAmount = (p, catalog, ln) => {
  if (ln.amount !== "" && ln.amount !== undefined && ln.amount !== null) return Number(ln.amount) || 0;
  const m = (catalog || []).find((x) => x.id === ln.itemId);
  if (!m) return 0;
  const itemPct = Number(m.pct) || 0;
  if (!itemPct) return m.base;
  return (m.base * lineContractPct(catalog, ln)) / itemPct;
};
const raKind = (catalog, r) => {
  if (r.kind === "excess") return "Excess";
  if (r.kind === "contract") return "Contract";
  return raLines(r).some((ln) => {
    const m = (catalog || []).find((x) => x.id === ln.itemId);
    return m && m.kind === "excess";
  }) ? "Excess" : "Contract";
};
// What the RA bills say about a schedule or excess item, as a share of that item.
const claimStateOf = (p, catalog, raList, itemId) => {
  const m = (catalog || []).find((x) => x.id === itemId);
  const itemPct = Number(m && m.pct) || 0;
  let claimed = 0, received = 0;
  (raList || []).forEach((r) => raLines(r).forEach((ln) => {
    if (ln.itemId !== itemId) return;
    const share = lineContractPct(catalog, ln);
    claimed += share;
    if (r.status === "Received") received += share;
  }));
  const pctOf = (v) => (itemPct ? (v / itemPct) * 100 : 0);
  return { claimed, received, claimedPct: pctOf(claimed), receivedPct: pctOf(received), itemPct };
};
const raGross = (p, catalog, r) =>
  raLines(r).reduce((s, ln) => s + lineAmount(p, catalog, ln), 0) + (Number(r.escalation) || 0);

function RaBills({ projects, allProjects, bills, rabills, setRabills, setProjects, focus, setFocus }) {
  const hostOf = (id) => {
    const found = allProjects.find((x) => x.id === id);
    return found ? billHost(found, allProjects).id : "";
  };
  const pid = hostOf(focus) || (projects[0] ? projects[0].id : "");
  const setPid = setFocus;
  const p = projects.find((x) => x.id === pid) || projects[0];
  if (!p) return <Panel title="No projects yet">Add one under Setup.</Panel>;
  const schedule = catalogFor(p, bills);
  const scheduleOnly = schedule.filter((x) => x.kind === "schedule");
  const excessItems = schedule.filter((x) => x.kind === "excess");
  const list = rabills[p.id] || [];
  const cv = Number(p.contractValue) || 0;
  const taxPct = Number(p.taxPct) || 0;

  const setList = (next) => setRabills({ ...rabills, [p.id]: next });
  const patch = (id, o) => setList(list.map((r) => (r.id === id ? { ...r, ...o } : r)));
  const add = (kind) => {
    const same = list.filter((r) => (r.kind || "contract") === kind).length + 1;
    setList([...list, {
      id: uid("ra"), kind,
      no: kind === "excess" ? `EX-${same}` : `RA-${same}`,
      date: todayISO(), items: [{ id: uid("l"), itemId: "", pct: "", amount: "" }],
      escalation: "", status: "Put up", receivedOn: "", credited: "",
    }]);
  };

  // how much of each schedule item has already been claimed, across every RA bill
  const claimedPctOf = (itemId, exceptRaId) => {
    let used = 0;
    list.forEach((r) => {
      if (r.id === exceptRaId) return;
      raLines(r).forEach((ln) => { if (ln.itemId === itemId) used += lineContractPct(schedule, ln); });
    });
    return used;
  };

  const billsOn = (itemId) => list.filter((r) => raLines(r).some((ln) => ln.itemId === itemId));
  // money claimed against an item, optionally only what has been received
  const valueOn = (itemId, status) => list
    .filter((r) => (status ? r.status === status : true))
    .reduce((s, r) => s + raLines(r).filter((ln) => ln.itemId === itemId).reduce((s2, ln) => s2 + lineAmount(p, schedule, ln), 0), 0);
  const esc = list.reduce((s, r) => s + (Number(r.escalation) || 0), 0);
  const isEx = (r) => raKind(schedule, r) === "Excess";
  const sumOf = (f) => list.filter(f).reduce((s, r) => s + raGross(p, schedule, r), 0);
  const claimed = sumOf((r) => !isEx(r));
  const received = sumOf((r) => !isEx(r) && r.status === "Received");
  const putup = sumOf((r) => !isEx(r) && r.status === "Put up");
  const exClaimed = sumOf(isEx);
  const exReceived = sumOf((r) => isEx(r) && r.status === "Received");

  return (
    <div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 14, background: t.panel, border: `1px solid ${t.rule}`, borderRadius: 4, padding: "10px 14px", flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, color: t.ink3 }}>Project</span>
        <select value={p.id} onChange={(e) => setPid(e.target.value)} style={{ ...inputStyle, width: 320 }}>
          {projects.map((x) => <option key={x.id} value={x.id}>{pLabel(x, allProjects)}</option>)}
        </select>
        <span style={{ fontSize: 12, color: t.ink2 }}>{p.projNo || ""}{p.folder ? ` · code ${p.folder}` : ""}</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          <button style={btnPrimary} onClick={() => add("contract")}>Add RA bill</button>
          <button style={{ ...btnPrimary, background: t.amber }} onClick={() => add("excess")} disabled={!excessItems.length}
            title={excessItems.length ? "" : "Set payment stages on an approved excess item first"}>Add excess bill</button>
        </div>
      </div>

      <Panel title="Contract position" note="Price escalation claimed under the RFP provision is added to the agreement value to give the final contract amount.">
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <Stat label="Agreement value (excl. GST)" value={money(cv)} />
          <Stat label="Price escalation claimed" value={money(esc)} tone={esc ? t.amber : undefined} />
          <Stat label="Final contract amount" value={money(cv + esc)} tone={t.deep} />
          <Stat label="Claimed to date" value={money(claimed)} />
          <Stat label="Received" value={money(received)} tone={t.green} />
          <Stat label="Put up, awaiting payment" value={money(putup)} tone={t.blue} />
        </div>
        {exClaimed ? (
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap", marginTop: 12, borderTop: `1px solid ${t.rule}`, paddingTop: 10 }}>
            <Stat label="Excess claimed" value={money(exClaimed)} tone={t.amber} />
            <Stat label="Excess received" value={money(exReceived)} tone={t.green} />
            <Stat label="Excess outstanding" value={money(Math.max(0, exClaimed - exReceived))} />
          </div>
        ) : null}
      </Panel>

      {scheduleOnly.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <Panel title="Schedule items — how much is left to claim" note="Percentage claimed across all RA bills against each item of the RFP schedule.">
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
                  <th style={{ padding: "5px 8px", width: 60 }}>Item</th>
                  <th style={{ padding: "5px 8px" }}>Type of payment stage</th>
                  <th style={{ padding: "5px 8px", width: 82, textAlign: "right" }}>RFP %</th>
                  <th style={{ padding: "5px 8px", width: 92, textAlign: "right" }}>Claimed %</th>
                  <th style={{ padding: "5px 8px", width: 120, textAlign: "right" }}>Value claimed</th>
                  <th style={{ padding: "5px 8px", width: 120, textAlign: "right" }}>Value received</th>
                  <th style={{ padding: "5px 8px", width: 86, textAlign: "right" }}>Left %</th>
                  <th style={{ padding: "5px 8px", width: 120, textAlign: "right" }}>Value left</th>
                  <th style={{ padding: "5px 8px", width: 160 }}>Claimed on RA bill</th>
                </tr></thead>
                <tbody>
                  {scheduleOnly.map((m, i) => {
                    const rfp = Number(m.pct) || 0;                      // item's share of the contract
                    const claimedPct = claimedPctOf(m.id, null);         // already a share of the contract
                    const leftPct = rfp - claimedPct;
                    const fmtPct = (v) => `${Number(v.toFixed(2))}%`;
                    const on = billsOn(m.id);
                    return (
                      <tr key={m.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                        <td style={{ padding: "5px 8px" }}>{m.item}</td>
                        <td style={{ padding: "5px 8px" }}>{m.name}</td>
                        <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmtPct(rfp)}</td>
                        <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmtPct(claimedPct)}</td>
                        <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums", color: t.blue }}>{valueOn(m.id) ? money(valueOn(m.id)) : "—"}</td>
                        <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums", color: t.green }}>{valueOn(m.id, "Received") ? money(valueOn(m.id, "Received")) : "—"}</td>
                        <td style={{ padding: "5px 8px", textAlign: "right" }}>
                          {leftPct <= 0.001 ? <Pill fg={t.green} bg={t.greenSoft}>fully claimed</Pill>
                            : claimedPct > 0 ? <Pill fg={t.amber} bg={t.amberSoft}>{fmtPct(leftPct)}</Pill>
                            : <span style={{ color: t.ink3, fontVariantNumeric: "tabular-nums" }}>{fmtPct(leftPct)}</span>}
                        </td>
                        <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{money(rfp ? (m.base * Math.max(0, leftPct)) / rfp : 0)}</td>
                        <td style={{ padding: "5px 8px", fontSize: 11.5, color: t.ink2 }}>
                          {on.length ? on.map((r) => {
                            const ln = raLines(r).find((l) => l.itemId === m.id) || {};
                            return `${r.no || "RA"} (${Number(lineContractPct(schedule, ln).toFixed(2))}%)`;
                          }).join(", ") : <span style={{ color: t.ink3 }}>—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      {excessItems.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <Panel title="Excess payment stages — how much is left to claim"
            note="Payment stages on approved excess items. Percentages here are a share of that excess item's amount, not of the contract.">
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
                  <th style={{ padding: "5px 8px", width: 200 }}>Excess item</th>
                  <th style={{ padding: "5px 8px", width: 54 }}>Item</th>
                  <th style={{ padding: "5px 8px" }}>Type of payment stage</th>
                  <th style={{ padding: "5px 8px", width: 76, textAlign: "right" }}>Stage %</th>
                  <th style={{ padding: "5px 8px", width: 88, textAlign: "right" }}>Claimed %</th>
                  <th style={{ padding: "5px 8px", width: 118, textAlign: "right" }}>Value claimed</th>
                  <th style={{ padding: "5px 8px", width: 118, textAlign: "right" }}>Value received</th>
                  <th style={{ padding: "5px 8px", width: 118, textAlign: "right" }}>Value left</th>
                  <th style={{ padding: "5px 8px", width: 150 }}>Claimed on bill</th>
                </tr></thead>
                <tbody>
                  {excessItems.map((m) => {
                    const used = claimedPctOf(m.id, null);
                    const left = (Number(m.pct) || 0) - used;
                    const on = billsOn(m.id);
                    const f = (v) => `${Number(v.toFixed(2))}%`;
                    return (
                      <tr key={m.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                        <td style={{ padding: "5px 8px", color: t.ink2 }}>{m.group}</td>
                        <td style={{ padding: "5px 8px" }}>{m.item}</td>
                        <td style={{ padding: "5px 8px" }}>{m.name}</td>
                        <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{f(Number(m.pct) || 0)}</td>
                        <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{f(used)}</td>
                        <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums", color: t.blue }}>{valueOn(m.id) ? money(valueOn(m.id)) : "—"}</td>
                        <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums", color: t.green }}>{valueOn(m.id, "Received") ? money(valueOn(m.id, "Received")) : "—"}</td>
                        <td style={{ padding: "5px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{money(m.pct ? (m.base * Math.max(0, left)) / Number(m.pct) : 0)}</td>
                        <td style={{ padding: "5px 8px", fontSize: 11.5, color: t.ink2 }}>
                          {on.length ? on.map((r) => `${r.no || "RA"} (${Number(lineContractPct(schedule, raLines(r).find((l) => l.itemId === m.id) || {}).toFixed(2))}%)`).join(", ") : <span style={{ color: t.ink3 }}>—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <Panel title={`RA bills — ${list.length}`}
          note="One RA bill can claim against several schedule items. Percentages are stated the same way as the RFP schedule — a share of the whole contract — and each line is capped at what is left unclaimed on that item.">
          {!list.length && <div style={{ fontSize: 13, color: t.ink3 }}>No RA bills raised yet for this project.</div>}
          {list.map((r) => {
            const lines = raLines(r);
            const tone = r.status === "Received" ? [t.green, t.greenSoft] : [t.blue, t.blueSoft];
            const gross = raGross(p, schedule, r);
            const setLines = (next) => patch(r.id, { items: next, itemId: undefined, pct: undefined, amount: undefined });
            const patchLine = (lid, o) => setLines(lines.map((l) => (l.id === lid ? { ...l, ...o } : l)));
            return (
              <div key={r.id} style={{ border: `1px solid ${t.rule}`, borderLeft: `3px solid ${tone[0]}`, borderRadius: 4, padding: 10, marginBottom: 10 }}>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
                  <Fld label="RA bill no." w={92}><input value={r.no || ""} onChange={(e) => patch(r.id, { no: e.target.value })} style={inputStyle} /></Fld>
                  <Fld label="Bill date" w={128}><input type="date" value={r.date || ""} onChange={(e) => patch(r.id, { date: e.target.value })} style={inputStyle} /></Fld>
                  {!isEx(r) && <Fld label="Price escalation" w={130}><input type="number" value={r.escalation ?? ""} onChange={(e) => patch(r.id, { escalation: e.target.value })} style={{ ...inputStyle, textAlign: "right" }} /></Fld>}
                  <div style={{ width: 150, paddingBottom: 6 }}>
                    <div style={{ fontSize: 11, color: t.ink3 }}>Bill total (excl. GST)</div>
                    <div style={{ fontSize: 15, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{money(gross)}</div>
                    {taxPct ? <div style={{ fontSize: 10.5, color: t.ink3 }}>{money(gross * (1 + taxPct / 100))} with GST</div> : null}
                  </div>
                  <div style={{ paddingBottom: 8 }}>
                    {isEx(r) ? <Pill fg={t.amber} bg={t.amberSoft}>excess bill</Pill> : <Pill fg={t.deep} bg={t.deepSoft}>RA bill</Pill>}
                  </div>
                  <Fld label="Status" w={124}>
                    <select value={r.status} onChange={(e) => patch(r.id, { status: e.target.value })} style={{ ...inputStyle, color: tone[0], background: tone[1], fontWeight: 600 }}>
                      <option value="Put up">Put up</option><option value="Received">Received</option>
                    </select></Fld>
                  <ConfirmButton label="×" style={{ marginBottom: 1, padding: "6px 9px" }} confirmLabel="Delete?" onConfirm={() => setList(list.filter((x) => x.id !== r.id))} />
                </div>

                <div style={{ marginTop: 8, borderTop: `1px solid ${t.rule}`, paddingTop: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 5 }}>Items claimed on this bill</div>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                    <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
                      <th style={{ padding: "4px 6px" }}>Schedule item</th>
                      <th style={{ padding: "4px 6px", width: 150 }}>% claimed</th>
                      <th style={{ padding: "4px 6px", width: 140 }}>Amount</th>
                      <th style={{ padding: "4px 6px", width: 46 }} />
                    </tr></thead>
                    <tbody>
                      {lines.map((ln) => {
                        const m = schedule.find((x) => x.id === ln.itemId);
                        const usedElse = ln.itemId ? claimedPctOf(ln.itemId, r.id) : 0;
                        const itemPct = Number(m && m.pct) || 0;
                        const cap = Math.max(0, itemPct - usedElse);
                        const over = ln.itemId && lineContractPct(schedule, ln) > cap + 0.001;
                        return (
                          <tr key={ln.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                            <td style={{ padding: 3 }}>
                              <select value={ln.itemId || ""} onChange={(e) => patchLine(ln.id, { itemId: e.target.value })} style={sm}>
                                <option value="">{(r.kind || "contract") === "excess" ? "— select an excess payment stage" : "— price escalation / other, no schedule item"}</option>
                                {(() => {
                                  const openItem = (s) => s.id === ln.itemId || claimedPctOf(s.id, null) < (Number(s.pct) || 0) - 0.001;
                                  const ex = (r.kind || "contract") === "excess";
                                  const sch = ex ? [] : scheduleOnly.filter(openItem);
                                  const exs = ex ? excessItems.filter(openItem) : [];
                                  return (
                                    <>
                                      {sch.length > 0 && (
                                        <optgroup label="RFP schedule">
                                          {sch.map((s) => <option key={s.id} value={s.id}>{s.item}. {s.name}</option>)}
                                        </optgroup>
                                      )}
                                      {[...new Set(exs.map((s) => s.group))].map((g) => (
                                        <optgroup key={g} label={`Excess — ${g}`}>
                                          {exs.filter((s) => s.group === g).map((s) => <option key={s.id} value={s.id}>{s.item}. {s.name}</option>)}
                                        </optgroup>
                                      ))}
                                    </>
                                  );
                                })()}
                              </select>
                            </td>
                            <td style={{ padding: 3 }}>
                              <input type="number" step="0.01" value={ln.v === 2 || ln.pct === "" || ln.pct === undefined ? (ln.pct ?? "") : Number(lineContractPct(schedule, ln).toFixed(2))}
                                placeholder={ln.itemId ? String(Number(cap.toFixed(2))) : ""}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  const capped = ln.itemId && v !== "" && Number(v) > cap ? String(Number(cap.toFixed(2))) : v;
                                  patchLine(ln.id, { pct: capped, v: 2 });
                                }}
                                style={{ ...sm, textAlign: "center", borderColor: over ? t.red : t.rule }} />
                              {ln.itemId ? (
                                <div style={{ fontSize: 10.5, color: cap > 0 ? t.ink3 : t.red }}>
                                  {cap > 0 ? `${Number(cap.toFixed(2))}% ${m && m.kind === "excess" ? "of this excess item" : "of contract"} still claimable` : "nothing left to claim"}
                                </div>
                              ) : null}
                            </td>
                            <td style={{ padding: 3 }}>
                              <input type="number" value={ln.amount ?? ""} placeholder={m ? String(Math.round(lineAmount(p, schedule, ln))) : ""}
                                onChange={(e) => patchLine(ln.id, { amount: e.target.value })} style={{ ...sm, textAlign: "right" }} />
                            </td>
                            <td style={{ padding: 3, textAlign: "right" }}>
                              <button style={{ ...btn, color: t.red, padding: "3px 7px" }} onClick={() => setLines(lines.filter((x) => x.id !== ln.id))}>×</button></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <button style={{ ...btn, marginTop: 6 }} onClick={() => setLines([...lines, { id: uid("l"), itemId: "", pct: "", amount: "" }])}>Add another item to this bill</button>
                </div>

                {r.status === "Received" && (() => {
                  const withGst = gross * (1 + taxPct / 100);
                  const ded = dedTotal(r);
                  const credited = Number(r.credited) || 0;
                  const suggested = { it: (gross * STD_DED.it) / 100, lc: (gross * STD_DED.lc) / 100, gstWithheld: (gross * STD_DED.gstWithheld) / 100 };
                  const room = (k) => Math.max(0, withGst - (ded - (Number(r[k]) || 0)));
                  const over = ded + credited - withGst;
                  const applyStd = () => patch(r.id, {
                    it: String(Math.round(suggested.it)), lc: String(Math.round(suggested.lc)),
                    gstWithheld: String(Math.round(suggested.gstWithheld)),
                  });
                  return (
                    <div style={{ marginTop: 8, borderTop: `1px solid ${t.rule}`, paddingTop: 8, background: "#FAFBFA", borderRadius: 3, padding: 10 }}>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>Receipt and deductions</span>
                        <span style={{ fontSize: 11.5, color: t.ink3 }}>bill with GST {money(withGst)}</span>
                        <button style={{ ...btn, fontSize: 11, padding: "3px 8px" }} onClick={applyStd}>Fill usual deductions (IT 10%, LC 1%, GST withheld 2%)</button>
                      </div>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
                        <Fld label="Received on" w={130}><input type="date" value={r.receivedOn || ""} onChange={(e) => patch(r.id, { receivedOn: e.target.value })} style={inputStyle} /></Fld>
                        <Fld label="Amount credited" w={140}>
                          <input type="number" value={r.credited ?? ""} placeholder={String(Math.max(0, Math.round(withGst - ded)))}
                            onChange={(e) => {
                              const v = e.target.value;
                              const capped = v !== "" && Number(v) > withGst - ded ? String(Math.max(0, Math.round(withGst - ded))) : v;
                              patch(r.id, { credited: capped });
                            }} style={{ ...inputStyle, textAlign: "right" }} /></Fld>
                        {DEDUCTIONS.map(([k, lbl]) => (
                          <Fld key={k} label={lbl} w={110}>
                            <input type="number" value={r[k] ?? ""} placeholder={suggested[k] ? String(Math.round(suggested[k])) : ""}
                              onChange={(e) => {
                                const v = e.target.value;
                                const capped = v !== "" && Number(v) > room(k) ? String(Math.round(room(k))) : v;
                                patch(r.id, { [k]: capped });
                              }} style={{ ...inputStyle, textAlign: "right" }} /></Fld>
                        ))}
                      </div>
                      <div style={{ marginTop: 8, fontSize: 12, color: t.ink2, display: "flex", gap: 16, flexWrap: "wrap" }}>
                        <span>Deducted <b style={{ fontVariantNumeric: "tabular-nums" }}>{money(ded)}</b></span>
                        <span>Credited <b style={{ fontVariantNumeric: "tabular-nums" }}>{money(credited)}</b></span>
                        <span>Accounted <b style={{ fontVariantNumeric: "tabular-nums" }}>{money(ded + credited)}</b> of {money(withGst)}</span>
                        {r.sd || r.eot ? <span style={{ color: t.amber }}>{money((Number(r.sd) || 0) + (Number(r.eot) || 0))} recoverable later</span> : null}
                        {over > 1 ? <span style={{ color: t.red, fontWeight: 700 }}>over the bill by {money(over)}</span>
                          : Math.abs(over) <= 1 && credited ? <span style={{ color: t.green, fontWeight: 600 }}>reconciled</span>
                          : credited ? <span style={{ color: t.amber }}>{money(-over)} unaccounted</span> : null}
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </Panel>
      </div>
    </div>
  );
}


/* ---------- EOT & excess statement ---------- */
function Statement({ projects, bills, rabills, focus, setFocus }) {
  const [tab, setTab] = useState("eot");
  const pFilter = focus || "";
  const setPFilter = setFocus;
  const scope = pFilter ? projects.filter((p) => p.id === pFilter) : projects;
  const th = { padding: "6px 8px", fontSize: 11, color: t.ink3, textAlign: "left", fontWeight: 600 };
  const td = { padding: "6px 8px", fontVariantNumeric: "tabular-nums" };

  const eotRows = [];
  scope.forEach((p) => {
    const base = baseCompletion(p);
    let running = base;
    (p.eots || []).forEach((e, i) => {
      const from = running;
      if (e.approvedOn) {
        if (e.newDate) { if (e.newDate > running) running = e.newDate; }
        else if (e.days) running = addDays(running, Number(e.days));
      }
      const to = e.approvedOn ? running : (e.newDate || (from && e.days ? addDays(from, Number(e.days)) : ""));
      eotRows.push({ p, e, i, from, to, days: e.days || (from && to ? diffDays(from, to) : ""), approved: !!e.approvedOn });
    });
  });
  const excessRows = [];
  scope.forEach((p) => (p.excess || []).forEach((x) => {
    const stages = x.payStages || [];
    const cat0 = catalogFor(p, bills || {});
    const ra0 = ((rabills || {})[p.id]) || [];
    const planning = stages.reduce((s2, st) => {
      const itemPct = Number(st.pct) || 0;
      if (!itemPct) return s2;
      const m = cat0.find((c) => c.id === st.id);
      if (!m) return s2;
      const cs = claimStateOf(p, cat0, ra0, st.id);
      return s2 + (m.base * planPctOf(st, itemPct, cs.claimed)) / itemPct;
    }, 0);
    const claimed = stages.filter((s) => s.state === "Claimed" || s.state === "Received").reduce((s2, s) => s2 + (s.amount ? Number(s.amount) : (((Number(x.approvedAmt) || Number(x.amount) || 0) * (Number(s.pct) || 0)) / 100)), 0);
    const received = stages.filter((s) => s.state === "Received").reduce((s2, s) => s2 + (s.amount ? Number(s.amount) : (((Number(x.approvedAmt) || Number(x.amount) || 0) * (Number(s.pct) || 0)) / 100)), 0);
    excessRows.push({ p, x, claimed, received, planning });
  }));

  const pendingEot = eotRows.filter((r) => !r.approved);
  const openExcess = excessRows.filter((r) => r.x.state !== "Approved");

  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        {[["eot", `EOT statement — ${eotRows.length}`], ["excess", `Excess statement — ${excessRows.length}`]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ ...btn, background: tab === k ? t.deep : "#fff", color: tab === k ? "#fff" : t.ink, border: tab === k ? "none" : `1px solid ${t.rule}`, padding: "6px 12px", fontSize: 13 }}>{l}</button>
        ))}
        <select value={pFilter} onChange={(e) => setPFilter(e.target.value)} style={{ ...inputStyle, width: 280, marginLeft: "auto" }}>
          <option value="">All projects</option>
          {treeOrder(projects).map((p) => <option key={p.id} value={p.id}>{pLabel(p, projects)}</option>)}
        </select>
      </div>

      {tab === "eot" && (
        <Panel title="Extension of time — project wise"
          note="Every extension applied for, the period it covers, how many days, and who it is sitting with. Rows still awaiting approval are listed first.">
          <div style={{ display: "flex", gap: 22, flexWrap: "wrap", marginBottom: 12 }}>
            <Stat label="Extensions on record" value={eotRows.length} />
            <Stat label="Awaiting approval" value={pendingEot.length} tone={pendingEot.length ? t.amber : t.green} />
            <Stat label="Days granted" value={eotRows.filter((r) => r.approved).reduce((s, r) => s + (Number(r.days) || 0), 0)} />
          </div>
          {!eotRows.length && <div style={{ fontSize: 13, color: t.ink3 }}>No extensions recorded. Add them on the Schedule &amp; securities tab.</div>}
          {eotRows.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead><tr>
                  <th style={{ ...th, width: 44 }}>Sr.</th><th style={th}>Project</th><th style={th}>EOT no.</th>
                  <th style={th}>Applied on</th><th style={th}>From</th><th style={th}>To</th>
                  <th style={{ ...th, textAlign: "right" }}>Days</th>
                  <th style={th}>Approved on</th><th style={th}>Pending with</th><th style={th}>Status</th>
                  <th style={th}>Remark</th>
                </tr></thead>
                <tbody>
                  {[...pendingEot, ...eotRows.filter((r) => r.approved)].map((r, i) => (
                    <tr key={i} style={{ borderTop: `1px solid ${t.rule}`, background: r.approved ? "transparent" : t.amberSoft + "55" }}>
                      <td style={{ padding: "6px 8px", color: t.ink3, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{i + 1}</td>
                      <td style={{ padding: "6px 8px" }}>{pLabel(r.p, projects)}</td>
                      <td style={{ padding: "6px 8px" }}>{r.e.no || `EOT-${r.i + 1}`}</td>
                      <td style={td}>{fmt(r.e.appliedOn)}</td>
                      <td style={td}>{fmt(r.from)}</td>
                      <td style={td}>{fmt(r.to)}</td>
                      <td style={{ ...td, textAlign: "right" }}>{r.days || "—"}</td>
                      <td style={td}>{fmt(r.e.approvedOn)}</td>
                      <td style={{ padding: "6px 8px", fontSize: 12, color: t.ink2 }}>{r.e.pendingWith || (r.approved ? "—" : "not recorded")}</td>
                      <td style={{ padding: "6px 8px" }}>
                        {r.approved ? <Pill fg={t.green} bg={t.greenSoft}>granted</Pill>
                          : r.e.appliedOn ? <Pill fg={t.amber} bg={t.amberSoft}>applied, awaiting</Pill>
                          : <Pill fg={t.ink3} bg="#F0F1EE">not applied</Pill>}
                      </td>
                      <td style={{ padding: "6px 8px", fontSize: 12, color: t.ink2 }}>{r.e.remark || ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      )}

      {tab === "excess" && (
        <Panel title="Excess and extra items — project wise"
          note="Claimed against approved amounts, what has been billed and received through the excess payment stages, and who each proposal is sitting with.">
          <div style={{ display: "flex", gap: 22, flexWrap: "wrap", marginBottom: 12 }}>
            <Stat label="Items" value={excessRows.length} />
            <Stat label="Still open" value={openExcess.length} tone={openExcess.length ? t.amber : t.green} />
            <Stat label="Claimed value" value={money(excessRows.reduce((s, r) => s + (Number(r.x.approvedAmt) || Number(r.x.amount) || 0), 0))} />
            <Stat label="Planning" value={money(excessRows.reduce((s, r) => s + (r.planning || 0), 0))} tone={t.amber} />
            <Stat label="Received" value={money(excessRows.reduce((s, r) => s + r.received, 0))} tone={t.green} />
          </div>
          {!excessRows.length && <div style={{ fontSize: 13, color: t.ink3 }}>No excess items recorded.</div>}
          {excessRows.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead><tr>
                  <th style={{ ...th, width: 44 }}>Sr.</th><th style={th}>Project</th><th style={th}>Extra work</th>
                  <th style={th}>Proposed on</th>
                  <th style={{ ...th, textAlign: "right" }}>Claimed</th>
                  <th style={th}>Approved on</th>
                  <th style={{ ...th, textAlign: "right" }}>Approved</th>
                  <th style={{ ...th, textAlign: "right" }}>Billed</th>
                  <th style={{ ...th, textAlign: "right" }}>Planning</th>
                  <th style={{ ...th, textAlign: "right" }}>Received</th>
                  <th style={{ ...th, textAlign: "right" }}>Outstanding</th>
                  <th style={th}>Stage</th><th style={th}>Pending with</th><th style={th}>Remark</th>
                </tr></thead>
                <tbody>
                  {excessRows.sort((a, b) => (Number(b.x.amount) || 0) - (Number(a.x.amount) || 0)).map((r, i) => {
                    const app = Number(r.x.approvedAmt) || 0;
                    const cl = Number(r.x.amount) || 0;
                    const outstanding = (app || cl) - r.received;
                    const done = false;
                    return (
                      <tr key={i} style={{ borderTop: `1px solid ${t.rule}`, opacity: done ? 0.6 : 1 }}>
                        <td style={{ padding: "6px 8px", color: t.ink3, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{i + 1}</td>
                        <td style={{ padding: "6px 8px" }}>{pLabel(r.p, projects)}</td>
                        <td style={{ padding: "6px 8px" }}>{r.x.desc || "(not described)"}</td>
                        <td style={td}>{fmt(r.x.proposedOn)}</td>
                        <td style={{ ...td, textAlign: "right" }}>{cl ? money(cl) : "—"}</td>
                        <td style={td}>{fmt(r.x.approvedOn)}</td>
                        <td style={{ ...td, textAlign: "right" }}>{app ? money(app) : <span style={{ color: t.ink3 }}>not yet</span>}</td>
                        <td style={{ ...td, textAlign: "right", color: t.blue }}>{r.claimed ? money(r.claimed) : "—"}</td>
                        <td style={{ ...td, textAlign: "right", color: t.amber }}>{r.planning ? money(r.planning) : "—"}</td>
                        <td style={{ ...td, textAlign: "right", color: t.green }}>{r.received ? money(r.received) : "—"}</td>
                        <td style={{ ...td, textAlign: "right", fontWeight: 700 }}>{money(Math.max(0, outstanding))}</td>
                        <td style={{ padding: "6px 8px", fontSize: 12 }}>
                          {r.x.state}
                          {r.x.woNo ? <div style={{ fontSize: 11, color: t.ink3 }}>WO {r.x.woNo}{r.x.woDate ? ` · ${fmt(r.x.woDate)}` : ""}</div> : null}
                        </td>
                        <td style={{ padding: "6px 8px", fontSize: 12, color: t.ink2 }}>{r.x.pendingWith || "not recorded"}</td>
                        <td style={{ padding: "6px 8px", fontSize: 12, color: t.ink2 }}>{r.x.remark || ""}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}

/* ---------- bill summary & financial planning ---------- */
function Finance({ projects, setProjects, bills, rabills, ledger, assign, lib, focus, setFocus }) {
  const taskById = {}; (lib ? lib.tasks : []).forEach((x) => (taskById[x.id] = x));
  const [cat, setCat] = useState("");
  const [stFilter, setStFilter] = useState("");
  const pFilter = focus || "";
  const setPFilter = setFocus;
  const pipeP = focus || "";
  const setPipeP = setFocus;
  const [tab, setTab] = useState("summary");
  const sum = (arr, f) => arr.reduce((s, x) => s + (Number(f(x)) || 0), 0);
  const catOf = (p) => p.category || (/PMC/i.test(p.name) ? "PMC" : "DPR");
  const stageAmt = (p, m) => (m.amt ? Number(m.amt) : (Number(p.contractValue) || 0) && m.pct ? ((Number(p.contractValue) || 0) * Number(m.pct)) / 100 : 0);
  const byFolder = {};
  projects.forEach((p) => { if (p.folder) byFolder[p.folder] = p; });
  const entered = [];
  projects.forEach((p) => {
    ((rabills || {})[p.id] || []).forEach((r) => {
      const cat2 = catalogFor(p, bills);
      const names = raLines(r).map((ln) => { const m = cat2.find((x) => x.id === ln.itemId); return m ? (m.item ? `${m.item}. ` : "") + m.name : "other"; });
      const amt = raGross(p, cat2, r);
      const isExcessBill = raKind(cat2, r) === "Excess";
      entered.push({ folder: p.folder, pname: p.name, cat: isExcessBill ? "Excess" : (p.category || (/PMC/i.test(p.name) ? "PMC" : "DPR")),
        billDate: r.date, billNo: r.no, desc: (names.join("; ") || "Price escalation / other") + (r.escalation ? " + escalation" : ""),
        amt, total: amt * (1 + (Number(p.taxPct) || 0) / 100),
        recvDate: r.receivedOn, recvAmt: r.credited, status: r.status });
    });
  });
  const planningRows = [];
  projects.forEach((p) => {
    const cat0 = catalogFor(p, bills);
    const ra0 = (rabills || {})[p.id] || [];
    cat0.forEach((m) => {
      const itemPct = Number(m.pct) || 0;
      if (!itemPct) return;
      const cs = claimStateOf(p, cat0, ra0, m.id);
      const plan = planPctOf(m.src, itemPct, cs.claimed);
      if (plan <= 0.001) return;
      planningRows.push({
        folder: p.folder, pname: p.name,
        cat: m.kind === "excess" ? "Excess" : (p.category || (/PMC/i.test(p.name) ? "PMC" : "DPR")),
        billDate: "", billNo: m.item || "",
        desc: m.kind === "excess" ? `${m.group} — ${m.name}` : m.name,
        amt: (m.base * plan) / itemPct, total: 0, recvDate: "", recvAmt: 0, status: "Planning",
      });
    });
  });
  const rows = [...ledger, ...entered, ...(stFilter === "Planning" || !stFilter ? planningRows : [])]
    .filter((l) => (cat ? l.cat === cat : true))
    .filter((l) => (stFilter ? l.status === stFilter : true))
    .filter((l) => {
      if (!pFilter) return true;
      const proj = projects.find((x) => x.id === pFilter);
      return proj && (l.pname === proj.name || (proj.folder && l.folder === proj.folder));
    });


  // a project's figures come from its payment stages when it has them, else from the bill register
  const figuresFor = (p) => {
    const ra = (rabills || {})[p.id] || [];
    if (ra.length) {
      const cat = catalogFor(p, bills);
      const gross = (r) => raGross(p, cat, r);
      const contractOnly = (r) => raKind(cat, r) !== "Excess";
      return {
        src: "claims",
        received: sum(ra.filter((r) => contractOnly(r) && r.status === "Received"), gross),
        putup: sum(ra.filter((r) => contractOnly(r) && r.status === "Put up"), gross),
        exReceived: sum(ra.filter((r) => !contractOnly(r) && r.status === "Received"), gross),
        exPutup: sum(ra.filter((r) => !contractOnly(r) && r.status === "Put up"), gross),
        planning: planningValue(p, cat, ra, "schedule"),
        exPlanning: planningValue(p, cat, ra, "excess"),
        escalation: sum(ra, (r) => Number(r.escalation) || 0),
      };
    }
    // excess figures from its own payment stages, for projects with no RA claims yet
    const exStages = (p.excess || []).flatMap((x) => (x.payStages || []).map((s) => ({
      s, base: Number(x.approvedAmt) || Number(x.amount) || 0,
    })));
    const exBy = (st) => sum(exStages.filter((o) => o.s.state === st),
      (o) => (o.s.amount ? Number(o.s.amount) : (o.base * (Number(o.s.pct) || 0)) / 100));
    const ms = bills[p.id] || [];
    if (ms.length) {
      const by = (st) => sum(ms.filter((m) => m.state === st), (m) => stageAmt(p, m));
      const cat0 = catalogFor(p, bills);
      return { src: "stages", received: by("Received"), putup: by("Claimed"),
        planning: planningValue(p, cat0, [], "schedule"),
        exPlanning: planningValue(p, cat0, [], "excess"),
        exReceived: exBy("Received"), exPutup: exBy("Claimed") };
    }
    const led = isPkg(p) ? [] : ledger.filter((l) => l.folder === p.folder);
    return {
      src: "register",
      received: sum(led.filter((l) => l.status === "Received"), (l) => l.amt),
      putup: sum(led.filter((l) => l.status === "Put up"), (l) => l.amt),
      planning: planningValue(p, catalogFor(p, bills), [], "schedule"),
      exPlanning: planningValue(p, catalogFor(p, bills), [], "excess"),
      exReceived: exBy("Received"), exPutup: exBy("Claimed"),
    };
  };

  const summary = CATEGORIES.map((c) => {
    const led = ledger.filter((l) => l.cat === c);
    const contract = c === "Excess"
      ? sum(projects.flatMap((p) => p.excess || []), (x) => Number(x.approvedAmt) || Number(x.amount) || 0)
      : sum(projects.filter((p) => catOf(p) === c), (p) => p.contractValue);
    const inCat = projects.filter((p) => (c === "Excess" ? false : catOf(p) === c));
    const f = inCat.map(figuresFor);
    const allF = projects.map(figuresFor);
    const received = c === "Excess" ? sum(allF, (x) => x.exReceived || 0) : sum(f, (x) => x.received);
    const putup = c === "Excess" ? sum(allF, (x) => x.exPutup || 0) : sum(f, (x) => x.putup);
    const planning = c === "Excess" ? sum(allF, (x) => x.exPlanning || 0) : sum(f, (x) => x.planning);
    return { c, contract, received, putup, planning, pending: contract - received };
  });
  const tot = {
    contract: sum(summary, (x) => x.contract), received: sum(summary, (x) => x.received),
    putup: sum(summary, (x) => x.putup), planning: sum(summary, (x) => x.planning),
    pending: sum(summary, (x) => x.pending),
  };
  const pc = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : "—");

  const fys = [...new Set(rows.map((l) => FY(l.recvDate || l.billDate)).filter(Boolean))].sort();
  const quarters = ["Q1", "Q2", "Q3", "Q4"];

  const recovery = projects.map((p) => {
    const led = isPkg(p) ? [] : ledger.filter((l) => l.folder === p.folder);
    const ms = bills[p.id] || [];
    const sd = sum(led, (l) => l.sd) + sum(ms, (m) => m.sd);
    const eot = sum(led, (l) => l.eot) + sum(ms, (m) => m.eot);
    const other = sum(led, (l) => l.withheld) + sum(ms, (m) => m.withheld);
    const sdDue = !!p.actualCompletion;
    const eotDue = (p.eots || []).some((e) => e.approvedOn);
    const back = Number(p.recovered) || 0;
    return { p, sd, eot, other, sdDue, eotDue, back, still: Math.max(0, sd + eot + other - back) };
  }).filter((x) => x.sd || x.eot || x.other);

  const th = { padding: "6px 8px", fontSize: 11, color: t.ink3, textAlign: "left", fontWeight: 600 };
  const td = { padding: "6px 8px", fontVariantNumeric: "tabular-nums", textAlign: "right" };

  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
        {[["summary", "Bill summary"], ["pipeline", "What to submit to claim"], ["quarter", "Quarter-wise planning"], ["recovery", "Pending recovery"], ["ledger", "Bill register"]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ ...btn, background: tab === k ? t.deep : "#fff", color: tab === k ? "#fff" : t.ink, border: tab === k ? "none" : `1px solid ${t.rule}`, padding: "6px 12px", fontSize: 13 }}>{l}</button>
        ))}
      </div>

      {tab === "summary" && (
        <>
          <Panel title="Bill summary" note={"Where a project has payment stages set up, its figures come from those stages \u2014 Received, Claimed shown as put up, and Planning. Projects without stages fall back to the bill register."}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr>
                <th style={th}>Category</th><th style={{ ...th, textAlign: "right" }}>Contract amount</th>
                <th style={{ ...th, textAlign: "right" }}>Received</th><th style={{ ...th, textAlign: "right" }}>Put up</th>
                <th style={{ ...th, textAlign: "right" }}>Planning</th>
                <th style={{ ...th, textAlign: "right" }}>Pending</th><th style={{ ...th, textAlign: "right" }}>Progress</th>
              </tr></thead>
              <tbody>
                {summary.map((s) => (
                  <tr key={s.c} style={{ borderTop: `1px solid ${t.rule}` }}>
                    <td style={{ padding: "6px 8px", fontWeight: 600 }}>{s.c}</td>
                    <td style={td}>{money(s.contract)}</td>
                    <td style={{ ...td, color: t.green }}>{money(s.received)}</td>
                    <td style={{ ...td, color: t.blue }}>{money(s.putup)}</td>
                    <td style={{ ...td, color: t.amber }}>{s.planning ? money(s.planning) : "—"}</td>
                    <td style={td}>{money(s.pending)}</td>
                    <td style={td}>{pc(s.received, s.contract)}</td>
                  </tr>
                ))}
                <tr style={{ borderTop: `2px solid ${t.rule}`, fontWeight: 700 }}>
                  <td style={{ padding: "8px" }}>Total</td>
                  <td style={td}>{money(tot.contract)}</td><td style={{ ...td, color: t.green }}>{money(tot.received)}</td>
                  <td style={{ ...td, color: t.blue }}>{money(tot.putup)}</td>
                  <td style={{ ...td, color: t.amber }}>{money(tot.planning)}</td><td style={td}>{money(tot.pending)}</td>
                  <td style={td}>{pc(tot.received, tot.contract)}</td>
                </tr>
              </tbody>
            </table>
          </Panel>

          <div style={{ marginTop: 16 }}>
            <Panel title="Position by project" note={"All amounts are exclusive of GST. Pending is the contract value less what has actually been received, so anything put up but unpaid still counts as pending. Planning is whatever you have marked Planning on the payment schedule under Schedule & securities."}>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr>
                      <th colSpan={5} />
                      <th colSpan={6} style={{ ...th, textAlign: "center", fontSize: 12, color: t.deep, background: t.deepSoft }}>Contract</th>
                      <th colSpan={6} style={{ ...th, textAlign: "center", fontSize: 12, color: t.amber, background: t.amberSoft, borderLeft: `2px solid ${t.rule}` }}>Excess and extra items</th>
                    </tr>
                    <tr>
                      <th style={{ ...th, width: 44 }}>Sr.</th><th style={th}>Project</th><th style={th}>Project no.</th><th style={th}>Project code</th><th style={th}>Category</th>
                      <th style={{ ...th, textAlign: "right" }}>Contract (excl. GST)</th>
                      <th style={{ ...th, textAlign: "right" }}>Received</th>
                      <th style={{ ...th, textAlign: "right" }}>Put up</th>
                      <th style={{ ...th, textAlign: "right" }}>Planning</th>
                      <th style={{ ...th, textAlign: "right" }}>Pending</th>
                      <th style={{ ...th, textAlign: "right" }}>Progress</th>
                      <th style={{ ...th, textAlign: "right", borderLeft: `2px solid ${t.rule}` }}>Excess (excl. GST)</th>
                      <th style={{ ...th, textAlign: "right" }}>Received</th>
                      <th style={{ ...th, textAlign: "right" }}>Put up</th>
                      <th style={{ ...th, textAlign: "right" }}>Planning</th>
                      <th style={{ ...th, textAlign: "right" }}>Pending</th>
                      <th style={{ ...th, textAlign: "right" }}>Progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {treeOrder(projects).map((p, si) => {
                      const f = figuresFor(p);
                      const rec = f.received, put = f.putup;
                      const cv = Number(p.contractValue) || 0;
                      const exVal = sum(p.excess || [], (x) => Number(x.approvedAmt) || Number(x.amount) || 0);
                      const exPlan = f.exPlanning || 0;
                      if (!cv && !rec && !put && !f.planning && !exVal) return null;
                      return (
                        <tr key={p.id} style={{ borderTop: `1px solid ${t.rule}`, opacity: p.archived ? 0.55 : 1 }}>
                          <td style={{ padding: "6px 8px", color: t.ink3, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{si + 1}</td>
                          <td style={{ padding: "6px 8px", paddingLeft: isPkg(p) ? 22 : 8 }}>{isPkg(p) ? "↳ " : ""}{isPkg(p) ? p.name : pName(p)}</td>
                          <td style={{ padding: "6px 8px", fontSize: 11.5, color: t.ink3 }}>{p.projNo || "—"}</td>
                          <td style={{ padding: "6px 8px", fontSize: 11.5, color: t.ink3 }}>{p.folder || "—"}</td>
                          <td style={{ padding: "6px 8px", fontSize: 12, color: t.ink3 }}>{catOf(p)}</td>
                          <td style={td}>{money(cv)}</td>
                          <td style={{ ...td, color: t.green }}>{rec ? money(rec) : "—"}</td>
                          <td style={{ ...td, color: t.blue }}>{put ? money(put) : "—"}</td>
                          <td style={{ ...td, color: t.amber }}>{f.planning ? money(f.planning) : "—"}</td>
                          <td style={td}>{money(Math.max(0, cv + (f.escalation || 0) - rec))}</td>
                          <td style={td}>{pc(rec, cv + (f.escalation || 0))}</td>
                          <td style={{ ...td, borderLeft: `2px solid ${t.rule}` }}>{exVal ? money(exVal) : "—"}</td>
                          <td style={{ ...td, color: t.green }}>{f.exReceived ? money(f.exReceived) : "—"}</td>
                          <td style={{ ...td, color: t.blue }}>{f.exPutup ? money(f.exPutup) : "—"}</td>
                          <td style={{ ...td, color: t.amber }}>{exPlan ? money(exPlan) : "—"}</td>
                          <td style={td}>{exVal ? money(Math.max(0, exVal - (f.exReceived || 0))) : "—"}</td>
                          <td style={td}>{exVal ? pc(f.exReceived || 0, exVal) : "—"}</td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>
        </>
      )}

      {tab === "pipeline" && (
        <Panel title="What to submit to claim"
          note={"Every payment stage still to be claimed, with the reports it depends on. Green means every linked report is submitted and the bill can go up."}
          right={
            <select value={pipeP} onChange={(e) => setPipeP(e.target.value)} style={{ ...inputStyle, width: 280 }}>
              <option value="">All projects</option>
              {treeOrder(projects.filter((p) => !p.archived)).map((p) => <option key={p.id} value={p.id}>{pLabel(p, projects)}</option>)}
            </select>
          }>
          {(() => {
            const rows = [];
            projects.filter((p) => !p.archived).filter((p) => (pipeP ? p.id === pipeP : true)).forEach((p) => {
              const cat = catalogFor(p, bills);
              const raList = (rabills || {})[p.id] || [];
              cat.forEach((m) => {
                const cs = claimStateOf(p, cat, raList, m.id);
                if (cs.claimedPct > 99.9) return;
                const src2 = m.kind === "excess"
                  ? ((p.excess || []).flatMap((x) => x.payStages || []).find((s) => s.id === m.id) || {})
                  : ((bills[p.id] || []).find((s) => s.id === m.id) || {});
                if (src2.state === "Received") return;
                const linked = (src2.linked || []).map((tid) => ({ task: taskById[tid], a: assign[`${p.id}|${tid}`] || {} })).filter((x) => x.task);
                const pend = linked.filter((x) => !DONE(x.a.status || "Not started"));
                rows.push({ p, m, src: src2, amt: m.base * (1 - cs.claimedPct / 100), linked, pend,
                  ready: linked.length > 0 && pend.length === 0 });
              });
            });
            rows.sort((a2, b2) => {
              const rank = (x) => (x.ready ? 0 : x.src.state === "Planning" ? 1 : 2);
              return rank(a2) - rank(b2) || b2.amt - a2.amt;
            });
            if (!rows.length) return <div style={{ fontSize: 13, color: t.ink3 }}>Nothing left to claim. Set up payment stages under Schedule &amp; securities.</div>;
            return (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead><tr>
                    <th style={{ ...th, width: 40 }}>Sr.</th>
                    <th style={{ ...th, width: 170 }}>Project</th>
                    <th style={{ ...th, width: 74 }}>Type</th>
                    <th style={{ ...th, width: 46 }}>Item</th>
                    <th style={th}>Payment stage</th>
                    <th style={{ ...th, width: 118, textAlign: "right" }}>Amount left</th>
                    <th style={{ ...th, width: 128 }}>Claim status</th>
                    <th style={{ ...th, width: 60 }}>No.</th>
                    <th style={{ ...th, width: 250 }}>Stage activity still pending</th>
                    <th style={{ ...th, width: 110 }}>Assigned to</th>
                    <th style={{ ...th, width: 92 }}>Due</th>
                    <th style={{ ...th, width: 110 }}>Status</th>
                  </tr></thead>
                  <tbody>
                    {rows.map((r, i) => {
                      const lines = r.pend.length ? r.pend : [null];
                      const tone = r.ready ? t.green : r.src.state === "Planning" ? t.amber : t.ink3;
                      return lines.map((x, j) => (
                        <tr key={`${i}-${j}`} style={{ borderTop: j === 0 ? `1px solid ${t.rule}` : "none", background: r.ready ? t.greenSoft + "44" : "transparent" }}>
                          {j === 0 && (
                            <>
                              <td rowSpan={lines.length} style={{ ...td, textAlign: "left", color: t.ink3, fontSize: 11.5, borderLeft: `3px solid ${tone}` }}>{i + 1}</td>
                              <td rowSpan={lines.length} style={{ padding: "6px 8px", fontSize: 12 }}>{pLabel(r.p, projects)}</td>
                              <td rowSpan={lines.length} style={{ padding: "6px 8px" }}>
                                {r.m.kind === "excess" ? <Pill fg={t.amber} bg={t.amberSoft}>excess</Pill> : <Pill fg={t.deep} bg={t.deepSoft}>RFP</Pill>}
                              </td>
                              <td rowSpan={lines.length} style={{ padding: "6px 8px", color: t.ink3 }}>{r.m.item}</td>
                              <td rowSpan={lines.length} style={{ padding: "6px 8px" }}>
                                {r.m.name}
                                {r.m.kind === "excess" ? <div style={{ fontSize: 11, color: t.ink3 }}>{r.m.group}</div> : null}
                              </td>
                              <td rowSpan={lines.length} style={{ ...td, fontWeight: 700 }}>{r.amt ? money(r.amt) : "—"}</td>
                              <td rowSpan={lines.length} style={{ padding: "6px 8px" }}>
                                {r.ready ? <Pill fg={t.green} bg={t.greenSoft}>ready to raise</Pill>
                                  : r.linked.length ? <Pill fg={t.ink2} bg="#F0F1EE">{r.pend.length} of {r.linked.length} pending</Pill>
                                  : <Pill fg={t.red} bg={t.redSoft}>no reports linked</Pill>}
                                {r.src.state === "Planning" ? <div style={{ marginTop: 3 }}><Pill fg={t.amber} bg={t.amberSoft}>planning</Pill></div> : null}
                              </td>
                            </>
                          )}
                          <td style={{ padding: "6px 8px", color: t.ink3, fontSize: 11.5 }}>{x ? x.task.code : ""}</td>
                          <td style={{ padding: "6px 8px" }}>{x ? x.task.name : <span style={{ color: t.ink3 }}>—</span>}</td>
                          <td style={{ padding: "6px 8px", fontSize: 12 }}>{x ? (x.a.owner || <span style={{ color: t.ink3 }}>unassigned</span>) : ""}</td>
                          <td style={td}>{x ? fmt(x.a.due) : ""}</td>
                          <td style={{ padding: "6px 8px" }}>
                            {x ? <Pill fg={STATUS_STYLE[x.a.status || "Not started"].fg} bg={STATUS_STYLE[x.a.status || "Not started"].bg}>{x.a.status || "Not started"}</Pill> : ""}
                          </td>
                        </tr>
                      ));
                    })}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </Panel>
      )}

      {tab === "quarter" && (
        <Panel title="Quarter-wise receipts" note="Bills raised and money actually received, by financial year and quarter. Use it to see which quarters carried the cash and to plan the year ahead.">
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr>
                <th style={th}>Financial year</th><th style={th}>Quarter</th>
                <th style={{ ...th, textAlign: "right" }}>Bills raised</th>
                <th style={{ ...th, textAlign: "right" }}>of which excess</th>
                <th style={{ ...th, textAlign: "right" }}>Amount received</th>
                <th style={{ ...th, textAlign: "right" }}>Bills</th>
              </tr></thead>
              <tbody>
                {fys.map((fy) => {
                  const fyRows = [];
                  let rTot = 0, bTot = 0;
                  quarters.forEach((q) => {
                    const exRows = [];
                    projects.forEach((pr) => (pr.excess || []).forEach((x) => (x.payStages || []).forEach((s) => {
                      if (!s.date) return;
                      exRows.push({ date: s.date, amt: s.amount ? Number(s.amount) : (((Number(x.approvedAmt) || Number(x.amount) || 0) * (Number(s.pct) || 0)) / 100) });
                    })));
                    const exAmt = exRows.filter((e) => FY(e.date) === fy && QTR(e.date) === q).reduce((s2, e) => s2 + e.amt, 0);
                    const raised = rows.filter((l) => FY(l.billDate) === fy && QTR(l.billDate) === q);
                    const got = rows.filter((l) => FY(l.recvDate) === fy && QTR(l.recvDate) === q);
                    const rAmt = sum(got, (l) => l.recvAmt), bAmt = sum(raised, (l) => l.amt);
                    const excess = exAmt + sum(raised.filter((l) => l.cat === "Excess"), (l) => l.amt);
                    rTot += rAmt; bTot += bAmt;
                    fyRows.push(
                      <tr key={fy + q} style={{ borderTop: `1px solid ${t.rule}` }}>
                        <td style={{ padding: "6px 8px", color: t.ink3 }}>{q === "Q1" ? fy : ""}</td>
                        <td style={{ padding: "6px 8px" }}>{q}</td>
                        <td style={td}>{bAmt ? money(bAmt) : "—"}</td>
                        <td style={{ ...td, color: excess ? t.amber : t.ink3 }}>{excess ? money(excess) : "—"}</td>
                        <td style={{ ...td, color: rAmt ? t.green : t.ink3 }}>{rAmt ? money(rAmt) : "—"}</td>
                        <td style={td}>{got.length || "—"}</td>
                      </tr>
                    );
                  });
                  fyRows.push(
                    <tr key={fy + "t"} style={{ background: "#FAFBFA", fontWeight: 700 }}>
                      <td style={{ padding: "6px 8px" }} colSpan={2}>{fy} total</td>
                      <td style={td}>{money(bTot)}</td><td /><td style={{ ...td, color: t.green }}>{money(rTot)}</td><td />
                    </tr>
                  );
                  return <React.Fragment key={fy}>{fyRows}</React.Fragment>;
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "recovery" && (
        <Panel title="Pending recovery"
          right={
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
              <Stat label="Still pending" tone={t.red} value={money(sum(recovery, (x) => x.still))} />
              <Stat label="Claimable now" tone={t.green}
                value={money(sum(recovery, (x) => (x.sdDue ? x.sd : 0) + (x.eotDue ? x.eot : 0) + x.other))} />
              <Stat label="Unlocks on completion or EOT" tone={t.amber}
                value={money(sum(recovery, (x) => (x.sdDue ? 0 : x.sd) + (x.eotDue ? 0 : x.eot)))} />
              <Stat label="Recovered so far" tone={t.green} value={money(sum(recovery, (x) => x.back))} />
            </div>
          } note={"Amounts deducted from bills that are still owed to you \u2014 from the register and from anything entered against a payment stage. Security deposit becomes claimable once the actual completion date is filled in. EOT withheld becomes claimable once an EOT is approved. Other withheld amounts can be added to any RA bill at any time, so they are claimable straight away. Enter what has actually come back under Recovered \u2014 Still pending keeps showing the balance until every rupee is back, whether or not the completion date is filled in."}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr>
                <th style={{ ...th, width: 44 }}>Sr.</th><th style={th}>Project</th><th style={th}>Project no.</th><th style={th}>Project code</th>
                <th style={{ ...th, textAlign: "right" }}>Security deposit</th>
                <th style={{ ...th, textAlign: "right" }}>EOT withheld</th>
                <th style={{ ...th, textAlign: "right" }}>Other withheld</th>
                <th style={{ ...th, textAlign: "right" }}>Total</th>
                <th style={{ ...th, textAlign: "right" }}>Claimable now</th>
                <th style={{ ...th, textAlign: "right" }}>On approval</th>
                <th style={{ ...th, textAlign: "right", width: 110 }}>Recovered</th>
                <th style={{ ...th, textAlign: "right" }}>Still pending</th>
                <th style={th}>Waiting on</th>
              </tr></thead>
              <tbody>
                {recovery.sort((a, b) => b.still - a.still).map(({ p, sd, eot, other, sdDue, eotDue, still }, si) => (
                  <tr key={p.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                    <td style={{ padding: "6px 8px", color: t.ink3, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{si + 1}</td>
                    <td style={{ padding: "6px 8px" }}>{pName(p)}</td>
                    <td style={{ padding: "6px 8px", fontSize: 12, color: t.ink3 }}>{p.projNo}</td>
                    <td style={{ padding: "6px 8px", fontSize: 12, color: t.ink3 }}>{p.folder || "—"}</td>
                    <td style={td}>{sd ? money(sd) : "—"}</td>
                    <td style={td}>{eot ? money(eot) : "—"}</td>
                    <td style={td}>{other ? money(other) : "—"}</td>
                    <td style={{ ...td, fontWeight: 700 }}>{money(sd + eot + other)}</td>
                    <td style={{ ...td, color: t.green }}>{money(other + (sdDue ? sd : 0) + (eotDue ? eot : 0))}</td>
                    <td style={{ ...td, color: t.amber }}>{money((sdDue ? 0 : sd) + (eotDue ? 0 : eot))}</td>
                    <td style={{ padding: 4 }}>
                      <input type="number" value={p.recovered ?? ""} placeholder="0"
                        onChange={(e) => setProjects((ps) => ps.map((x) => (x.id === p.id ? { ...x, recovered: e.target.value } : x)))}
                        style={{ ...sm, textAlign: "right" }} />
                    </td>
                    <td style={{ ...td, fontWeight: 700, color: still ? t.red : t.green }}>{still ? money(still) : "cleared"}</td>
                    <td style={{ padding: "6px 8px" }}>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {sd ? (sdDue ? <Pill fg={t.green} bg={t.greenSoft}>SD — claim now</Pill> : <Pill fg={t.ink3} bg="#F0F1EE">SD on completion</Pill>) : null}
                        {eot ? (eotDue ? <Pill fg={t.green} bg={t.greenSoft}>EOT granted — claim now</Pill> : <Pill fg={t.amber} bg={t.amberSoft}>awaiting EOT</Pill>) : null}
                        {other ? <Pill fg={t.green} bg={t.greenSoft}>other — add to next RA bill</Pill> : null}
                      </div>
                    </td>
                  </tr>
                ))}
                <tr style={{ borderTop: `2px solid ${t.rule}`, fontWeight: 700 }}>
                  <td style={{ padding: 8 }} colSpan={4}>Total</td>
                  <td style={td}>{money(sum(recovery, (x) => x.sd))}</td>
                  <td style={td}>{money(sum(recovery, (x) => x.eot))}</td>
                  <td style={td}>{money(sum(recovery, (x) => x.other))}</td>
                  <td style={td}>{money(sum(recovery, (x) => x.sd + x.eot + x.other))}</td>
                  <td style={{ ...td, color: t.green }}>{money(sum(recovery, (x) => x.other + (x.sdDue ? x.sd : 0) + (x.eotDue ? x.eot : 0)))}</td>
                  <td style={{ ...td, color: t.amber }}>{money(sum(recovery, (x) => (x.sdDue ? 0 : x.sd) + (x.eotDue ? 0 : x.eot)))}</td>
                  <td style={td}>{money(sum(recovery, (x) => x.back))}</td>
                  <td style={{ ...td, color: t.red }}>{money(sum(recovery, (x) => x.still))}</td>
                  <td />
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "ledger" && (
        <Panel title={`Bill register — ${rows.length} bills`}
          right={<div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <select value={pFilter} onChange={(e) => setPFilter(e.target.value)} style={{ ...inputStyle, width: 200 }}>
              <option value="">All projects</option>
              {treeOrder(projects).map((x) => <option key={x.id} value={x.id}>{pLabel(x, projects)}</option>)}
            </select>
            <select value={stFilter} onChange={(e) => setStFilter(e.target.value)} style={{ ...inputStyle, width: 140 }}>
              <option value="">All statuses</option><option value="Received">Received</option>
              <option value="Put up">Put up</option><option value="Planning">Planning</option>
            </select>
            <select value={cat} onChange={(e) => setCat(e.target.value)} style={{ ...inputStyle, width: 140 }}>
              <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
          </div>}>
          <div style={{ overflowX: "auto", maxHeight: 620, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
              <thead><tr>
                <th style={{ ...th, width: 44 }}>Sr.</th><th style={th}>Project</th><th style={th}>Code</th><th style={th}>Cat.</th><th style={th}>Bill date</th><th style={th}>No.</th>
                <th style={th}>Description</th><th style={{ ...th, textAlign: "right" }}>Amount</th>
                <th style={{ ...th, textAlign: "right" }}>With GST</th><th style={th}>Received on</th>
                <th style={{ ...th, textAlign: "right" }}>Received</th><th style={th}>Status</th>
              </tr></thead>
              <tbody>
                {rows.slice().sort((a, b) => (b.billDate || "").localeCompare(a.billDate || "")).map((l, i) => {
                  const p = byFolder[l.folder];
                  const ok = l.status === "Received";
                  return (
                    <tr key={i} style={{ borderTop: `1px solid ${t.rule}` }}>
                      <td style={{ padding: "5px 8px", color: t.ink3, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{i + 1}</td>
                      <td style={{ padding: "5px 8px" }}>{l.pname || (p ? pName(p) : l.folder)}</td>
                      <td style={{ padding: "5px 8px", color: t.ink3, fontSize: 11.5 }}>{l.folder || "—"}</td>
                      <td style={{ padding: "5px 8px", color: t.ink3 }}>{l.cat}</td>
                      <td style={{ padding: "5px 8px", fontVariantNumeric: "tabular-nums" }}>{fmt(l.billDate)}</td>
                      <td style={{ padding: "5px 8px" }}>{l.billNo}</td>
                      <td style={{ padding: "5px 8px", maxWidth: 260 }}>{l.desc}</td>
                      <td style={td}>{money(l.amt)}</td>
                      <td style={td}>{money(l.total)}</td>
                      <td style={{ padding: "5px 8px", fontVariantNumeric: "tabular-nums" }}>{fmt(l.recvDate)}</td>
                      <td style={{ ...td, color: ok ? t.green : t.ink3 }}>{l.recvAmt ? money(l.recvAmt) : "—"}</td>
                      <td style={{ padding: "5px 8px" }}>
                        {ok ? <Pill fg={t.green} bg={t.greenSoft}>received</Pill>
                          : l.status === "Planning" ? <Pill fg={t.amber} bg={t.amberSoft}>planning</Pill>
                          : <Pill fg={t.blue} bg={t.blueSoft}>put up</Pill>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}

/* ---------- monthly progress reports ---------- */
const MPR_DUE_DAY = 10;
const mprState = (p, mk, rec) => {
  const dueDate = `${mk}-${String(p.mprDay || MPR_DUE_DAY).padStart(2, "0")}`;
  if (rec && rec.submitted) return { key: rec.submitted <= dueDate ? "ontime" : "late", dueDate };
  if (days(dueDate) < 0) return { key: "missed", dueDate };
  return { key: "pending", dueDate };
};
const MPR_TONE = {
  ontime: [t.green, t.greenSoft, "on time"],
  late: [t.amber, t.amberSoft, "late"],
  missed: [t.red, t.redSoft, "not submitted"],
  pending: [t.ink3, "#F0F1EE", "not yet due"],
};

function MprView({ projects, mpr, setMpr, team, setProjects, lib, assign, setAx }) {
  const mprTask = lib.tasks.find((x) => x.mpr);
  // What the stage checklist says about this month's MPR activity
  const fromChecklist = (pid) => {
    if (!mprTask) return {};
    const r = assign[`${pid}|${mprTask.id}`] || {};
    const out = {};
    if (r.given) out[r.given.slice(0, 7)] = { status: r.status || "Not started", submitted: r.actual || "", by: r.owner || "" };
    (r.history || []).forEach((h) => {
      const mk = (h.due || h.actual || "").slice(0, 7);
      if (!mk) return;
      if (h.actual) out[mk] = { status: h.status, submitted: h.actual, by: h.by || r.owner || "" };
    });
    return out;
  };
  const [count, setCount] = useState(12);
  const [edit, setEdit] = useState(null);
  const months = lastMonths(count);
  // who the activity is set to by default, if this project has no one named
  const defaultOwner = (p) => {
    if (!mprTask) return "";
    const r = assign[`${p.id}|${mprTask.id}`] || {};
    return r.owner || mprTask.owner || suggestOwner(mprTask.name) || "";
  };
  const raw = (pid, mk) => mpr[`${pid}|${mk}`] || {};
  // the grid merges what you logged here with what the checklist activity shows
  const rec = (pid, mk) => {
    const own = raw(pid, mk);
    const ck = (fromChecklist(pid) || {})[mk] || {};
    return {
      ...ck, ...own,
      submitted: own.submitted || ck.submitted || "",
      owner: own.owner || ck.by || "",
      status: own.submitted ? "Submitted" : ck.status || "",
    };
  };
  const setRec = (pid, mk, o) => {
    setMpr({ ...mpr, [`${pid}|${mk}`]: { ...(mpr[`${pid}|${mk}`] || {}), ...o } });
    // keep the stage checklist in step for the month the activity is currently open on
    if (mprTask && o.submitted !== undefined) {
      const r = assign[`${pid}|${mprTask.id}`] || {};
      if (r.given && r.given.slice(0, 7) === mk) {
        setAx(pid, mprTask.id, o.submitted ? { actual: o.submitted, status: "Submitted" } : { actual: "", status: "In progress" });
      }
    }
  };

  const tally = {};
  projects.forEach((p) => {
    months.forEach((mk) => {
      const r = rec(p.id, mk);
      const st = mprState(p, mk, r).key;
      if (st === "pending") return;
      const who = r.owner || p.mprOwner || defaultOwner(p) || "unassigned";
      tally[who] = tally[who] || { ontime: 0, late: 0, missed: 0 };
      tally[who][st]++;
    });
  });

  return (
    <div>
      <Panel title="Monthly progress reports"
        note={`Linked to activity 0.16 on the stage checklist — a month shows "running" while that activity is in progress and flips to the date once it is submitted, either here or there. Due on the ${MPR_DUE_DAY}th unless you set a different day for a project.`}
        right={
          <select value={count} onChange={(e) => setCount(Number(e.target.value))} style={{ ...inputStyle, width: 150 }}>
            <option value={6}>Last 6 months</option><option value={12}>Last 12 months</option><option value={24}>Last 24 months</option>
          </select>
        }>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 10 }}>
          {[["running", [t.blue, t.blueSoft, "in progress on the checklist"]], ...Object.entries(MPR_TONE)].map(([k, v]) => (
            <span key={k} style={{ fontSize: 11, color: t.ink2, display: "inline-flex", gap: 5, alignItems: "center" }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: v[1], border: `1px solid ${v[0]}` }} />{v[2]}
            </span>
          ))}
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 12 }}>
            <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
              <th style={{ padding: "6px 4px", width: 34 }}>Sr.</th>
              <th style={{ padding: "6px 8px", width: 180, position: "sticky", left: 0, background: t.panel }}>Project</th>
              <th style={{ padding: "6px 8px", width: 130 }}>Responsible</th>
              {months.map((mk) => <th key={mk} style={{ padding: "6px 4px", width: 62, textAlign: "center" }}>{monthLabel(mk)}</th>)}
            </tr></thead>
            <tbody>
              {projects.map((p, si) => (
                <tr key={p.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                  <td style={{ padding: "6px 4px", color: t.ink3, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{si + 1}</td>
                  <td style={{ padding: "6px 8px", paddingLeft: isPkg(p) ? 20 : 8, fontWeight: isPkg(p) ? 400 : 600, position: "sticky", left: 0, background: t.panel }}>{isPkg(p) ? "↳ " : ""}{isPkg(p) ? p.name : pName(p)}</td>
                  <td style={{ padding: 4 }}>
                    <select value={p.mprOwner || ""} onChange={(e) => setProjects((ps) => ps.map((x) => x.id === p.id ? { ...x, mprOwner: e.target.value } : x))} style={sm}>
                      <option value="">{defaultOwner(p) ? `— ${defaultOwner(p)} (standard)` : "— unassigned"}</option>
                      {team.map((m) => <option key={m} value={m}>{m}</option>)}</select>
                  </td>
                  {months.map((mk) => {
                    const r = rec(p.id, mk);
                    const st = mprState(p, mk, r);
                    const running = !r.submitted && r.status === "In progress";
                    const tone = running ? [t.blue, t.blueSoft, "in progress"] : MPR_TONE[st.key];
                    const label = r.submitted
                      ? `${r.submitted.slice(8)}/${r.submitted.slice(5, 7)}`
                      : running ? "running" : st.key === "missed" ? "—" : "·";
                    return (
                      <td key={mk} style={{ padding: 2, textAlign: "center" }}>
                        <button onClick={() => setEdit({ pid: p.id, mk, name: p.name })}
                          title={`${pName(p)} · ${monthLabel(mk)} · due ${fmt(st.dueDate)} · ${r.submitted ? tone[2] : running ? "in progress on the checklist" : tone[2]}${r.owner ? ` · ${r.owner}` : ""}`}
                          style={{ width: "100%", border: `1px solid ${tone[0]}33`, background: tone[1], color: tone[0], borderRadius: 3, padding: "5px 2px", fontSize: running ? 10 : 11, fontWeight: 600, cursor: "pointer", fontVariantNumeric: "tabular-nums" }}>
                          {label}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div style={{ marginTop: 16 }}>
        <Panel title="Submission record by person" note="Counted over the months shown above. Months not yet due are left out.">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {Object.entries(tally).sort((a, b) => (b[1].ontime + b[1].late + b[1].missed) - (a[1].ontime + a[1].late + a[1].missed)).map(([who, v]) => {
              const tot = v.ontime + v.late + v.missed;
              return (
                <div key={who} style={{ border: `1px solid ${t.rule}`, borderRadius: 3, padding: "8px 12px", minWidth: 170 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{who}</div>
                  <div style={{ fontSize: 11, color: t.ink3, marginBottom: 5 }}>{Math.round((v.ontime / tot) * 100)}% on time, {tot} due</div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <Pill fg={t.green} bg={t.greenSoft}>{v.ontime} on time</Pill>
                    {v.late ? <Pill fg={t.amber} bg={t.amberSoft}>{v.late} late</Pill> : null}
                    {v.missed ? <Pill fg={t.red} bg={t.redSoft}>{v.missed} missed</Pill> : null}
                  </div>
                </div>
              );
            })}
            {!Object.keys(tally).length && <div style={{ fontSize: 13, color: t.ink3 }}>Nothing recorded yet.</div>}
          </div>
        </Panel>
      </div>

      {edit && (
        <Modal title={`${edit.name} — ${monthLabel(edit.mk)} progress report`} onClose={() => setEdit(null)} width={470}>
          <div style={{ display: "grid", gap: 10 }}>
            <label style={{ fontSize: 11, color: t.ink3 }}>Date actually submitted
              <input type="date" value={rec(edit.pid, edit.mk).submitted || ""} onChange={(e) => setRec(edit.pid, edit.mk, { submitted: e.target.value })} style={{ ...inputStyle, marginTop: 4 }} /></label>
            <label style={{ fontSize: 11, color: t.ink3 }}>Submitted by
              <select value={rec(edit.pid, edit.mk).owner || ""} onChange={(e) => setRec(edit.pid, edit.mk, { owner: e.target.value })} style={{ ...inputStyle, marginTop: 4 }}>
                <option value="">— use the project&rsquo;s responsible person</option>{team.map((m) => <option key={m} value={m}>{m}</option>)}</select></label>
            <label style={{ fontSize: 11, color: t.ink3 }}>Remarks
              <input value={rec(edit.pid, edit.mk).remarks || ""} placeholder="3 sets hard copy, letter no.…" onChange={(e) => setRec(edit.pid, edit.mk, { remarks: e.target.value })} style={{ ...inputStyle, marginTop: 4 }} /></label>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={btnPrimary} onClick={() => { setRec(edit.pid, edit.mk, { submitted: todayISO() }); setEdit(null); }}>Mark submitted today</button>
              <button style={btn} onClick={() => { setRec(edit.pid, edit.mk, { submitted: "" }); setEdit(null); }}>Clear</button>
              <button style={{ ...btn, marginLeft: "auto" }} onClick={() => setEdit(null)}>Done</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}




/* ---------- sign in ---------- */
/* ---------- expenses ---------- */
function Expenses({ me, isEmp, projects, meetings, expenses, setExpenses }) {
  const [groupByProject, setGroupByProject] = useState(true);
  const [lastProject, setLastProject] = useState("");
  const [tab, setTab] = useState("entries");
  // Every login keeps its own expenses and sees nothing of anyone else's.
  const person = me;
  const [fy, setFy] = useState(fyOf(todayISO()));

  // One line per spend: the visit it belongs to, its category and the amount. Nothing else is
  // recorded — no bill or voucher numbers, no monthly sheets.
  const mine = expenses.filter((e) => e.emp === person);
  const inFy = (e) => fyOf(e.date) === fy;
  const rowsFy = mine.filter(inFy);

  const visits = [];
  projects.forEach((p) => (meetings[p.id] || []).forEach((m) => {
    if (isEmp && !hasName(m.attendees, me) && m.by !== me) return;
    visits.push({ p, m });
  }));

  const add = () => setExpenses([...expenses, {
    id: uid("e"), emp: person, visitId: "", projectId: lastProject, date: todayISO(),
    cat: EXPENSE_CATS[0], amount: "",
  }]);
  const patch = (id, o) => setExpenses(expenses.map((e) => (e.id === id ? { ...e, ...o } : e)));
  const drop = (id) => setExpenses(expenses.filter((e) => e.id !== id));
  // Picking the visit is what sets the date and the project — that is the whole record.
  const onVisit = (id, vid) => {
    const v = visits.find((x) => x.m.id === vid);
    patch(id, v ? { visitId: vid, projectId: v.p.id, date: v.m.date || todayISO() } : { visitId: "" });
  };

  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const inr = (n) => (Number(n) || 0).toLocaleString("en-IN");
  const th = { padding: "6px 8px", fontSize: 11, color: t.ink3, textAlign: "left", fontWeight: 600 };
  const rt = { padding: "5px 6px", textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const projName = (id) => { const p = projects.find((x) => x.id === id); return p ? pName(p) : ""; };

  const printEntries = () => {
    const rows = rowsFy.slice().sort((a, b) =>
      (projName(a.projectId) || "zz").localeCompare(projName(b.projectId) || "zz") || (a.date || "").localeCompare(b.date || ""));
    const groups = [...new Set(rows.map((r) => r.projectId))];
    const body = groups.map((gid) => {
      const g = rows.filter((r) => r.projectId === gid);
      const tot = g.reduce((s, e) => s + (Number(e.amount) || 0), 0);
      const pr = projects.find((x) => x.id === gid);
      return `<h1>${esc(pr ? pName(pr) : "No project set")}</h1>
        <div class="meta">${esc(person)} · F.Y. ${fy}${pr && pr.projNo ? ` · ${esc(pr.projNo)}` : ""}</div>
        ${tableHtml(["Sr.", "Visit date", "Category", "Amount (Rs.)"],
          g.map((e, i) => [i + 1, fmt(e.date), esc(e.cat), `<div class="r">${inr(e.amount)}</div>`])
            .concat([["", "", "<b>Total</b>", `<div class="r"><b>${inr(tot)}</b></div>`]]))}`;
    }).join('<div style="page-break-after:always"></div>');
    printDoc(`Expenses — ${person} — F.Y. ${fy}`, firmHead() + body, "A4", false);
  };

  const printByCat = () => {
    const pool = rowsFy;
    const rows = [];
    const colTot = EXPENSE_CATS.map(() => 0);
    treeOrder(projects).forEach((p) => {
      const cells = EXPENSE_CATS.map((c) => pool.filter((e) => e.projectId === p.id && e.cat === c).reduce((s, e) => s + (Number(e.amount) || 0), 0));
      const tot = cells.reduce((s, v) => s + v, 0);
      if (!tot) return;
      cells.forEach((v, i) => { colTot[i] += v; });
      rows.push([rows.length + 1, esc(pName(p)), ...cells.map((v) => `<div class="r">${v ? inr(v) : ""}</div>`), `<div class="r"><b>${inr(tot)}</b></div>`]);
    });
    rows.push(["", "<b>Total</b>", ...colTot.map((v) => `<div class="r"><b>${v ? inr(v) : ""}</b></div>`),
      `<div class="r"><b>${inr(colTot.reduce((s, v) => s + v, 0))}</b></div>`]);
    printDoc(`Expenses by project and category — F.Y. ${fy}`,
      `${firmHead()}<h1>Expenses by project and category</h1><div class="meta">F.Y. ${fy} · ${esc(person)}</div>`
      + tableHtml(["Sr.", "Project", ...EXPENSE_CATS, "Total"], rows), "A3", true);
  };

  // A plain function, not a component, so typing in a cell never remounts the row.
  const expRow = (e, i) => (
    <tr key={e.id} style={{ borderTop: `1px solid ${t.rule}` }}>
      <td style={{ padding: "6px 8px", color: t.ink3, fontSize: 11.5 }}>{i + 1}</td>
      <td style={{ padding: 3 }}>
        <select value={e.visitId || ""} onChange={(ev) => onVisit(e.id, ev.target.value)} style={{ ...sm, borderColor: isEmp && !e.visitId ? t.red : t.rule }}>
          {!isEmp && <option value="">— not tied to a visit</option>}
          {isEmp && !e.visitId && <option value="">— choose the visit</option>}
          {visits.map(({ p, m }) => <option key={m.id} value={m.id}>{fmt(m.date)} · {p.name} · {m.kind}</option>)}
        </select>
      </td>
      <td style={{ padding: 3 }}><input type="date" value={e.date || ""} onChange={(ev) => patch(e.id, { date: ev.target.value })} style={sm} /></td>
      <td style={{ padding: 3 }}>
        <select value={e.projectId || ""} onChange={(ev) => { patch(e.id, { projectId: ev.target.value }); setLastProject(ev.target.value); }} style={sm}>
          <option value="">— select</option>
          {treeOrder(projects).map((p) => <option key={p.id} value={p.id}>{pName(p)}</option>)}
        </select>
      </td>
      <td style={{ padding: 3 }}>
        <select value={e.cat} onChange={(ev) => patch(e.id, { cat: ev.target.value })} style={sm}>
          {EXPENSE_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </td>
      <td style={{ padding: 3 }}><input type="number" value={e.amount ?? ""} onChange={(ev) => patch(e.id, { amount: ev.target.value })} style={{ ...sm, textAlign: "right" }} /></td>
      <td style={{ padding: 3, textAlign: "right" }}><ConfirmButton label="×" style={{ padding: "3px 7px" }} confirmLabel="Delete?" onConfirm={() => drop(e.id)} /></td>
    </tr>
  );

  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        {[["entries", "Expense entries"], ["bycat", "Project × category"]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ ...btn, background: tab === k ? t.deep : "#fff", color: tab === k ? "#fff" : t.ink, border: tab === k ? "none" : `1px solid ${t.rule}`, padding: "6px 12px", fontSize: 13 }}>{l}</button>
        ))}
        <span style={{ fontSize: 12, color: t.ink3, marginLeft: "auto" }}>{person} — own expenses</span>
        <select value={fy} onChange={(e) => setFy(e.target.value)} style={{ ...inputStyle, width: 120 }}>
          {[...new Set([fyOf(todayISO()), ...expenses.map((e) => fyOf(e.date)).filter(Boolean)])].sort().map((f) => <option key={f} value={f}>F.Y. {f}</option>)}
        </select>
      </div>

      {tab === "entries" && (
        <Panel title={`Expense entries — ${person} · F.Y. ${fy}`}
          note="One line per spend: pick the visit, the project and the category, and enter the amount. Picking a visit fills in its date."
          right={
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <label style={{ fontSize: 12, color: t.ink2, display: "inline-flex", gap: 5, alignItems: "center" }}>
                <input type="checkbox" checked={groupByProject} onChange={(e) => setGroupByProject(e.target.checked)} /> group by project
              </label>
              <button style={btn} onClick={printEntries}>Print project-wise</button>
              <button style={btnPrimary} onClick={add}>Add expense</button>
            </div>
          }>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr>
                <th style={{ ...th, width: 40 }}>Sr.</th>
                <th style={{ ...th, width: 240 }}>Visit</th>
                <th style={{ ...th, width: 130 }}>Date</th>
                <th style={{ ...th, width: 220 }}>Project</th>
                <th style={th}>Category</th>
                <th style={{ ...th, width: 130 }}>Amount</th>
                <th style={{ ...th, width: 46 }} />
              </tr></thead>
              <tbody>
                {(() => {
                  const rows = rowsFy.slice().sort((a, b) => (groupByProject
                    ? (projName(a.projectId) || "zz").localeCompare(projName(b.projectId) || "zz") || (a.date || "").localeCompare(b.date || "")
                    : (a.date || "").localeCompare(b.date || "")));
                  const out = [];
                  let lastProj = null;
                  rows.forEach((e, i) => {
                    if (groupByProject && e.projectId !== lastProj) {
                      lastProj = e.projectId;
                      const sub = rows.filter((x) => x.projectId === e.projectId).reduce((s, x) => s + (Number(x.amount) || 0), 0);
                      out.push(
                        <tr key={`g${e.projectId}`} style={{ background: t.deepSoft }}>
                          <td colSpan={5} style={{ padding: "5px 8px", fontSize: 12, fontWeight: 700, color: t.deep }}>
                            {projName(e.projectId) || "(no project set)"}
                          </td>
                          <td style={{ ...rt, fontWeight: 700, color: t.deep }}>{money(sub)}</td>
                          <td />
                        </tr>
                      );
                    }
                    out.push(expRow(e, i));
                  });
                  return out;
                })()}
              </tbody>
              <tfoot><tr style={{ borderTop: `2px solid ${t.rule}`, fontWeight: 700 }}>
                <td colSpan={5} style={{ padding: 8 }}>Total for F.Y. {fy}</td>
                <td style={rt}>{money(rowsFy.reduce((s, e) => s + (Number(e.amount) || 0), 0))}</td>
                <td />
              </tr></tfoot>
            </table>
          </div>
          {!rowsFy.length && <div style={{ fontSize: 13, color: t.ink3, marginTop: 8 }}>Nothing entered this financial year yet.</div>}
        </Panel>
      )}

      {tab === "bycat" && (
        <Panel title={`Expenses by project and category — F.Y. ${fy}`}
          note="Where the money went on each project, head by head, across the whole financial year."
          right={<button style={btn} onClick={printByCat}>Print</button>}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
              <thead><tr>
                <th style={{ ...th, width: 40 }}>Sr.</th>
                <th style={{ ...th, minWidth: 170 }}>Project</th>
                {EXPENSE_CATS.map((c) => <th key={c} style={{ ...th, textAlign: "right", width: 106 }}>{c}</th>)}
                <th style={{ ...th, textAlign: "right", width: 110 }}>Total</th>
              </tr></thead>
              <tbody>
                {(() => {
                  const pool = rowsFy;
                  const rows = treeOrder(projects).map((p) => {
                    const cells = EXPENSE_CATS.map((c) => pool.filter((e) => e.projectId === p.id && e.cat === c).reduce((s, e) => s + (Number(e.amount) || 0), 0));
                    return { p, cells, tot: cells.reduce((s, v) => s + v, 0) };
                  }).filter((r) => r.tot);
                  const colTot = EXPENSE_CATS.map((_, i) => rows.reduce((s, r) => s + r.cells[i], 0));
                  if (!rows.length) return <tr><td colSpan={EXPENSE_CATS.length + 3} style={{ padding: "10px 8px", color: t.ink3 }}>Nothing recorded this financial year.</td></tr>;
                  return [
                    ...rows.map((r, i) => (
                      <tr key={r.p.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                        <td style={{ padding: "5px 8px", color: t.ink3 }}>{i + 1}</td>
                        <td style={{ padding: "5px 8px" }}>{pName(r.p)}</td>
                        {r.cells.map((v, j) => <td key={j} style={{ ...rt, color: v ? t.ink : t.ink3 }}>{v ? v.toLocaleString("en-IN") : ""}</td>)}
                        <td style={{ ...rt, fontWeight: 700 }}>{r.tot.toLocaleString("en-IN")}</td>
                      </tr>
                    )),
                    <tr key="tot" style={{ borderTop: `2px solid ${t.rule}`, fontWeight: 700 }}>
                      <td colSpan={2} style={{ padding: "6px 8px" }}>Total</td>
                      {colTot.map((v, j) => <td key={j} style={rt}>{v ? v.toLocaleString("en-IN") : ""}</td>)}
                      <td style={rt}>{colTot.reduce((s, v) => s + v, 0).toLocaleString("en-IN")}</td>
                    </tr>,
                  ];
                })()}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

    </div>
  );
}

/* ---------- my profile (employee) ---------- */
function MyProfile({ me, profiles, setProfiles, tasks }) {
  const p = (profiles || {})[me] || {};
  const patch = (o) => setProfiles((all) => ({ ...(all || {}), [me]: { ...((all || {})[me] || {}), ...o } }));
  const rating = ratingsFrom(tasks.filter((r) => r.owner === me))[me];
  return (
    <ProfileModalInline name={me} profile={p} onPatch={patch} tasks={tasks} rating={rating} />
  );
}
function ProfileModalInline({ name, profile, onPatch, tasks, rating }) {
  const p = profile || {};
  const open = tasks.filter((r) => r.owner === name && isOpen(r.status)).length;
  const closed = tasks.filter((r) => r.owner === name && !isOpen(r.status)).length;
  return (
    <Panel title="My profile" note="Your own details. The office uses the account number and mobile on your expense sheets.">
      <div style={{ display: "flex", gap: 16, alignItems: "center", paddingBottom: 14, borderBottom: `1px solid ${t.rule}` }}>
        <Avatar name={name} size={64} />
        <div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>{name}</div>
          <Stars value={rating ? rating.avg : 0} size={16} />
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 20 }}>
          <Stat label="Open tasks" value={open} tone={open ? t.blue : undefined} />
          <Stat label="Closed" value={closed} tone={closed ? t.green : undefined} />
          <Stat label="Total experience" value={spanSince(p.passing) || "—"} />
          <Stat label="In this office" value={spanSince(p.doj) || "—"} />
        </div>
      </div>
      <div style={{ display: "grid", gap: 8, marginTop: 12, maxWidth: 520 }}>
        {PROFILE_FIELDS.map(([k, lbl, type]) => (
          <label key={k} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 12 }}>
            <span style={{ width: 170, color: t.ink3 }}>{lbl}</span>
            <input type={type} value={p[k] ?? ""} placeholder="not provided" onChange={(e) => onPatch({ [k]: e.target.value })} style={{ ...inputStyle, flex: 1 }} />
          </label>
        ))}
      </div>
    </Panel>
  );
}


/* ---------- letter numbering ---------- */
const LETTER_CSV_COLS = ["Sr No", "Date", "Category", "Number", "Sent By", "Sent To", "Subject",
  "CC To", "Subject Category", "Referred To", "Reply Letter Of", "Action", "Action Status",
  "Employee Remark", "Remark"];

function Letters({ projects, allProjects, letters, setLetters, team, former, me, isEmp, focus, setFocus }) {
  const hosts = treeOrder(projects);
  const pid = (focus && projects.some((x) => x.id === focus) ? focus : (hosts[0] ? hosts[0].id : ""));
  const p = projects.find((x) => x.id === pid);
  const list = ((letters || {})[pid] || []).slice().sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));
  const [edit, setEdit] = useState(null);
  const [adding, setAdding] = useState(null);
  const [f, setF] = useState({ serial: "", date: "", number: "", sentBy: "", sentTo: "", subject: "", subjectCategory: "", cat: "", action: "" });
  const fileRef = useRef(null);
  const [msg, setMsg] = useState("");
  const everyone = [...new Set([...(team || []), ...(former || [])])];

  const write = (next) => setLetters({ ...(letters || {}), [pid]: next });
  const patch = (id, o) => write(list.map((l) => (l.id === id ? { ...l, ...o } : l)));
  const log = (l, event, note) => ({ ...l, history: [...(l.history || []), { on: todayISO(), by: me, event, note: note || "" }] });
  const push = (l) => { write([...list, l]); setEdit(l.id); };

  const addNew = (category) => {
    const serial = nextSerial(list);
    const seq = category === "Outward" ? nextOutwardSeq(list) : "";
    push({
      id: uid("L"), serial, sortOrder: Number(serial), date: todayISO(), category,
      number: category === "Outward" ? buildOutwardNumber(p, serial, seq) : "", outwardSeq: seq,
      sentBy: category === "Outward" ? me : "", sentTo: "", subject: "", ccTo: "",
      subjectCategory: "", referredTo: "", referredToPerson: "", needsReply: category !== "Outward",
      repliedAt: "", replyOfSerial: "", remark: "", actionType: null, actionStatus: null, employeeRemark: "",
      history: [{ on: todayISO(), by: me, event: "created", note: category }],
    });
  };

  // category change rebuilds or clears the auto number, as if it were created fresh
  const setCategory = (l, category) => {
    if (category === "Outward") {
      const seq = l.outwardSeq || nextOutwardSeq(list.filter((x) => x.id !== l.id));
      patch(l.id, { category, outwardSeq: seq, number: buildOutwardNumber(p, l.serial, seq) });
    } else {
      patch(l.id, { category, outwardSeq: "", number: /\//.test(l.number || "") ? "" : l.number });
    }
  };

  // linking a reply closes the original's pending state
  const setReplyOf = (l, serial) => {
    patch(l.id, { replyOfSerial: serial });
    const orig = list.find((x) => String(x.serial) === String(serial));
    if (!orig) return;
    const closed = orig.actionType
      ? log({ ...orig, actionStatus: "Completed" }, "replied", `reply logged as ${l.serial}`)
      : log({ ...orig, needsReply: false, repliedAt: todayISO() }, "replied", `reply logged as ${l.serial}`);
    write(list.map((x) => (x.id === orig.id ? closed : x.id === l.id ? { ...x, replyOfSerial: serial } : x)));
  };

  const filtered = list
    .filter((l) => (isEmp ? l.referredToPerson === me : true))
    .filter((l) => (f.cat ? l.category === f.cat : true))
    .filter((l) => (f.action ? (l.actionStatus || "") === f.action : true))
    .filter((l) => ["serial", "date", "number", "sentBy", "sentTo", "subject", "subjectCategory"]
      .every((k) => !f[k] || String(l[k] || "").toLowerCase().includes(f[k].toLowerCase())));

  const pending = list.filter((l) => (isEmp ? l.referredToPerson === me : true)).filter(letterOpen);

  const th = { padding: "6px 8px", fontSize: 11, color: t.ink3, textAlign: "left", fontWeight: 600 };
  const actionLabel = (l) => (l.actionType ? `${l.actionType} · ${l.actionStatus || "Pending"}` : (l.needsReply && !l.repliedAt ? "Reply pending" : "—"));
  const actionTone = (l) => {
    if (!l.actionType) return l.needsReply && !l.repliedAt ? [t.amber, t.amberSoft] : [t.ink3, "#F0F1EE"];
    if (l.actionStatus === "Close") return [t.green, t.greenSoft];
    if (l.actionStatus === "Completed") return [t.blue, t.blueSoft];
    return [t.amber, t.amberSoft];
  };

  const toCsv = () => {
    const rows = list.map((l) => [l.serial, fmt(l.date), l.category, l.number, l.sentBy, l.sentTo, l.subject,
      l.ccTo, l.subjectCategory, l.referredTo, l.replyOfSerial, l.actionType || "", l.actionStatus || "",
      l.employeeRemark, l.remark]);
    downloadFile(`Letter register — ${p ? pName(p) : "project"}.csv`, "text/csv;charset=utf-8",
      "\ufeff" + [LETTER_CSV_COLS, ...rows].map((r) => r.map(csvCell).join(",")).join("\n"));
  };
  const blankCsv = () => downloadFile("Letter register template.csv", "text/csv;charset=utf-8",
    "\ufeff" + LETTER_CSV_COLS.slice(0, 11).join(",") + "\n");

  const parseCsv = (text) => {
    const lines = text.replace(/^\ufeff/, "").split(/\r?\n/).filter((x) => x.trim());
    if (!lines.length) return [];
    const split = (line) => {
      const out = []; let cur = "", q = false;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
        else if (c === '"') q = true;
        else if (c === ",") { out.push(cur); cur = ""; }
        else cur += c;
      }
      out.push(cur); return out;
    };
    const head = split(lines[0]).map((h) => h.trim().toLowerCase());
    const at = (row, name) => { const i = head.indexOf(name.toLowerCase()); return i < 0 ? "" : (row[i] || "").trim(); };
    const toIso = (s) => {
      if (!s) return "";
      const m = String(s).match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
      if (m) { const y = m[3].length === 2 ? `20${m[3]}` : m[3]; return `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; }
      return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
    };
    const have = new Set(list.map((l) => String(l.serial)));
    const out = [];
    lines.slice(1).forEach((line) => {
      const r = split(line);
      const serial = at(r, "Sr No");
      if (!serial || have.has(serial)) return;
      have.add(serial);
      out.push({
        id: uid("L"), serial, sortOrder: parseFloat(serial) || (list.length + out.length + 1),
        date: toIso(at(r, "Date")), category: at(r, "Category") || "Inward", number: at(r, "Number"),
        outwardSeq: "", sentBy: at(r, "Sent By"), sentTo: at(r, "Sent To"), subject: at(r, "Subject"),
        ccTo: at(r, "CC To"), subjectCategory: at(r, "Subject Category"), referredTo: at(r, "Referred To"),
        referredToPerson: everyone.includes(at(r, "Referred To")) ? at(r, "Referred To") : "",
        needsReply: false, repliedAt: "", replyOfSerial: at(r, "Reply Letter Of"), remark: at(r, "Remark"),
        actionType: null, actionStatus: null, employeeRemark: "",
        history: [{ on: todayISO(), by: me, event: "imported", note: "" }],
      });
    });
    return out;
  };

  if (!p) return <Panel title="No projects yet">Add one under Setup.</Panel>;
  const current = edit ? list.find((l) => l.id === edit) : null;

  return (
    <div>
      <div style={{ position: "sticky", top: 0, zIndex: 5, background: t.panel, border: `1px solid ${t.rule}`, borderRadius: 4, padding: "10px 14px", marginBottom: 14, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, color: t.ink3 }}>Project</span>
        <select value={pid} onChange={(e) => setFocus(e.target.value)} style={{ ...inputStyle, width: 290 }}>
          {hosts.map((x) => <option key={x.id} value={x.id}>{pLabel(x, allProjects)}</option>)}
        </select>
        <span style={{ fontSize: 12, color: t.ink2 }}>{p.projNo || ""}{p.folder ? ` · code ${p.folder}` : ""}</span>
        {!isEmp && (
          <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button style={btnPrimary} onClick={() => addNew("Outward")}>Add outward</button>
            <button style={btn} onClick={() => addNew("Inward")}>Add inward</button>
            <button style={btn} onClick={() => addNew("Other")}>Add other</button>
            <button style={btn} onClick={() => setAdding({ serial: "", date: "", category: "Inward" })}>Add old letter</button>
            <button style={btn} onClick={toCsv}>Download CSV</button>
            <button style={btn} onClick={() => fileRef.current.click()}>Import CSV</button>
            <button style={btn} onClick={blankCsv}>Blank template</button>
            <input ref={fileRef} type="file" accept=".csv,text/csv" style={{ display: "none" }} onChange={(e) => {
              const file = e.target.files[0]; if (!file) return;
              const rd = new FileReader();
              rd.onload = () => {
                const rows = parseCsv(String(rd.result));
                if (rows.length) write([...list, ...rows]);
                setMsg(rows.length ? `Imported ${rows.length} letters.` : "Nothing imported — every Sr No already exists, or the headers did not match.");
              };
              rd.readAsText(file);
              e.target.value = "";
            }} />
          </div>
        )}
      </div>
      {msg && <div style={{ fontSize: 12, color: msg.startsWith("Imported") ? t.green : t.red, marginBottom: 10 }}>{msg}</div>}

      {pending.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <Panel title={`Reply pending — ${pending.length}`} accent={t.amber}
            note="Letters waiting on a reply, or referred to someone with an action still open.">
            {pending.map((l) => {
              const tone = actionTone(l);
              return (
                <div key={l.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 0", borderTop: `1px solid ${t.rule}`, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11.5, color: t.ink3, width: 44 }}>{l.serial}</span>
                  <span style={{ fontSize: 12, fontVariantNumeric: "tabular-nums", width: 70 }}>{fmt(l.date)}</span>
                  <span style={{ flex: 1, minWidth: 200, fontSize: 13 }}>{l.subject || l.number || "(no subject)"}</span>
                  <span style={{ fontSize: 12, color: t.ink2 }}>{l.referredTo || l.sentTo || ""}</span>
                  <Pill fg={tone[0]} bg={tone[1]}>{actionLabel(l)}</Pill>
                  {!isEmp && l.needsReply && !l.repliedAt && !l.actionType && (
                    <button style={btn} onClick={() => patch(l.id, { needsReply: false, repliedAt: todayISO() })}>Mark replied</button>
                  )}
                  <button style={btn} onClick={() => setEdit(l.id)}>Open</button>
                </div>
              );
            })}
          </Panel>
        </div>
      )}

      <Panel title={isEmp ? `Letters referred to me — ${filtered.length}` : `Letter register — ${filtered.length} of ${list.length}`}
        note={isEmp ? "Only letters referred to you. Open one to write your remark and submit it back to the DGM."
          : "Outward letters are numbered automatically from the project number, code, Sr No and running sequence. Inward and other letters take the number as received."}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr>
                <th style={{ ...th, width: 52 }}>Sr</th>
                <th style={{ ...th, width: 92 }}>Date</th>
                <th style={{ ...th, width: 180 }}>Number</th>
                <th style={{ ...th, width: 92 }}>Category</th>
                <th style={{ ...th, width: 120 }}>Sent by</th>
                <th style={{ ...th, width: 130 }}>Sent to</th>
                <th style={{ ...th, minWidth: 200 }}>Subject</th>
                <th style={{ ...th, width: 120 }}>CC to</th>
                <th style={{ ...th, width: 120 }}>Referred to</th>
                <th style={{ ...th, width: 140 }}>Action</th>
                <th style={{ ...th, width: 120 }} />
              </tr>
              <tr>
                {["serial", "date", "number"].map((k) => (
                  <th key={k} style={{ padding: 3 }}><input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder="filter" style={{ ...sm, fontWeight: 400 }} /></th>
                ))}
                <th style={{ padding: 3 }}>
                  <select value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })} style={sm}>
                    <option value="">all</option>{LETTER_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </th>
                {["sentBy", "sentTo", "subject"].map((k) => (
                  <th key={k} style={{ padding: 3 }}><input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder="filter" style={{ ...sm, fontWeight: 400 }} /></th>
                ))}
                <th />
                <th style={{ padding: 3 }}><input value={f.subjectCategory} onChange={(e) => setF({ ...f, subjectCategory: e.target.value })} placeholder="subj. cat." style={{ ...sm, fontWeight: 400 }} /></th>
                <th style={{ padding: 3 }}>
                  <select value={f.action} onChange={(e) => setF({ ...f, action: e.target.value })} style={sm}>
                    <option value="">all</option>{ACTION_STATES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </th>
                <th />
              </tr>
            </thead>
            <tbody>
              {!filtered.length && <tr><td colSpan={11} style={{ padding: "10px 8px", color: t.ink3 }}>No letters match.</td></tr>}
              {filtered.map((l) => {
                const tone = actionTone(l);
                return (
                  <tr key={l.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                    <td style={{ padding: "6px 8px", color: t.ink3, fontVariantNumeric: "tabular-nums" }}>{l.serial}</td>
                    <td style={{ padding: "6px 8px", fontVariantNumeric: "tabular-nums" }}>{fmt(l.date)}</td>
                    <td style={{ padding: "6px 8px", fontSize: 12 }}>{l.number || <span style={{ color: t.ink3 }}>—</span>}</td>
                    <td style={{ padding: "6px 8px" }}>
                      <Pill fg={l.category === "Outward" ? t.deep : l.category === "Inward" ? t.blue : t.ink3}
                        bg={l.category === "Outward" ? t.deepSoft : l.category === "Inward" ? t.blueSoft : "#F0F1EE"}>{l.category}</Pill>
                    </td>
                    <td style={{ padding: "6px 8px" }}>{l.sentBy || "—"}</td>
                    <td style={{ padding: "6px 8px" }}>{l.sentTo || "—"}</td>
                    <td style={{ padding: "6px 8px" }}>
                      {l.subject || <span style={{ color: t.ink3 }}>—</span>}
                      {l.subjectCategory ? <div style={{ fontSize: 11, color: t.ink3 }}>{l.subjectCategory}</div> : null}
                      {l.replyOfSerial ? <div style={{ fontSize: 11, color: t.ink3 }}>reply of {l.replyOfSerial}</div> : null}
                    </td>
                    <td style={{ padding: "6px 8px", fontSize: 12, color: t.ink2 }}>{l.ccTo || "—"}</td>
                    <td style={{ padding: "6px 8px", fontSize: 12 }}>{l.referredTo || "—"}</td>
                    <td style={{ padding: "6px 8px" }}><Pill fg={tone[0]} bg={tone[1]}>{actionLabel(l)}</Pill></td>
                    <td style={{ padding: 4, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button style={btn} onClick={() => setEdit(l.id)}>{isEmp ? "Open" : "View / edit"}</button>
                      {!isEmp && <ConfirmButton label="×" style={{ marginLeft: 4, padding: "4px 8px" }} confirmLabel="Delete?"
                        onConfirm={() => write(list.filter((x) => x.id !== l.id))} />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      {adding && !isEmp && (
        <Modal title="Add an old letter" onClose={() => setAdding(null)} width={460}>
          <div style={{ display: "grid", gap: 10 }}>
            <p style={{ fontSize: 12, color: t.ink3, margin: 0 }}>
              For backfilling a paper register. Give the Sr No exactly as it appears — including a suffix such as 2a for a letter inserted between 2 and 3.
            </p>
            <Fld label="Sr No"><input value={adding.serial} placeholder="e.g. 2a" onChange={(e) => setAdding({ ...adding, serial: e.target.value })} style={inputStyle} /></Fld>
            <Fld label="Date (dd/mm/yyyy)"><input value={adding.date} placeholder="14/03/2025" onChange={(e) => setAdding({ ...adding, date: e.target.value })} style={inputStyle} /></Fld>
            <Fld label="Category">
              <select value={adding.category} onChange={(e) => setAdding({ ...adding, category: e.target.value })} style={inputStyle}>
                {LETTER_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select></Fld>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={btnPrimary} onClick={() => {
                const s = adding.serial.trim();
                if (!s) return;
                const m = String(adding.date).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
                const iso = m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : "";
                push({
                  id: uid("L"), serial: s, sortOrder: parseFloat(s.replace(/[a-z]/g, "")) + (/[a-z]/.test(s) ? (s.charCodeAt(s.length - 1) - 96) / 100 : 0),
                  date: iso, category: adding.category, number: "", outwardSeq: "",
                  sentBy: "", sentTo: "", subject: "", ccTo: "", subjectCategory: "", referredTo: "",
                  referredToPerson: "", needsReply: false, repliedAt: "", replyOfSerial: "", remark: "",
                  actionType: null, actionStatus: null, employeeRemark: "",
                  history: [{ on: todayISO(), by: me, event: "back-dated entry", note: "" }],
                });
                setAdding(null);
              }}>Add letter</button>
              <button style={btn} onClick={() => setAdding(null)}>Cancel</button>
            </div>
            <div style={{ borderTop: `1px solid ${t.rule}`, paddingTop: 10 }}>
              <div style={{ fontSize: 11.5, color: t.ink3, marginBottom: 6 }}>Or insert one straight after an existing letter:</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {list.filter((l) => /^\d+$/.test(String(l.serial))).slice(-8).map((l) => (
                  <button key={l.id} style={btn} onClick={() => {
                    const ins = insertSerialAfter(list, l.serial);
                    push({
                      id: uid("L"), ...ins, date: todayISO(), category: "Inward", number: "", outwardSeq: "",
                      sentBy: "", sentTo: "", subject: "", ccTo: "", subjectCategory: "", referredTo: "",
                      referredToPerson: "", needsReply: false, repliedAt: "", replyOfSerial: "", remark: "",
                      actionType: null, actionStatus: null, employeeRemark: "",
                      history: [{ on: todayISO(), by: me, event: "inserted", note: `after ${l.serial}` }],
                    });
                    setAdding(null);
                  }}>after {l.serial}</button>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {current && (
        <Modal title={`${current.category} letter ${current.serial}`} onClose={() => setEdit(null)} width={640}>
          <LetterForm l={current} p={p} list={list} team={everyone} me={me} isEmp={isEmp}
            onPatch={(o) => patch(current.id, o)} onLog={(event, note, o) => write(list.map((x) => (x.id === current.id ? log({ ...x, ...(o || {}) }, event, note) : x)))}
            onCategory={(c) => setCategory(current, c)} onReplyOf={(s) => setReplyOf(current, s)} onClose={() => setEdit(null)} />
        </Modal>
      )}
    </div>
  );
}

function LetterForm({ l, p, list, team, me, isEmp, onPatch, onLog, onCategory, onReplyOf, onClose }) {
  const [remark, setRemark] = useState(l.employeeRemark || "");
  const cats = [...ACT_CATEGORIES, "Other"];
  const knownCat = cats.includes(l.subjectCategory);
  const ro = isEmp;

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Fld label="Sr No" w={70}><input value={l.serial} readOnly style={{ ...inputStyle, background: "#FAFBFA" }} /></Fld>
        <Fld label="Date" w={140}><input type="date" value={l.date || ""} disabled={ro} onChange={(e) => onPatch({ date: e.target.value })} style={inputStyle} /></Fld>
        <Fld label="Category" w={120}>
          <select value={l.category} disabled={ro} onChange={(e) => onCategory(e.target.value)} style={inputStyle}>
            {LETTER_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select></Fld>
        <Fld label={l.category === "Outward" ? "Number (auto)" : "Number"} w={230}>
          <input value={l.number || ""} readOnly={l.category === "Outward" || ro}
            onChange={(e) => onPatch({ number: e.target.value })}
            style={{ ...inputStyle, background: l.category === "Outward" ? "#FAFBFA" : "#fff" }} /></Fld>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Fld label="Sent by" w={190}><input value={l.sentBy || ""} disabled={ro} onChange={(e) => onPatch({ sentBy: e.target.value })} style={inputStyle} /></Fld>
        <Fld label="Sent to" w={190}><input value={l.sentTo || ""} disabled={ro} onChange={(e) => onPatch({ sentTo: e.target.value })} style={inputStyle} /></Fld>
        <Fld label="CC to" w={190}><input value={l.ccTo || ""} disabled={ro} onChange={(e) => onPatch({ ccTo: e.target.value })} style={inputStyle} /></Fld>
      </div>

      <Fld label="Subject"><input value={l.subject || ""} disabled={ro} onChange={(e) => onPatch({ subject: e.target.value })} style={inputStyle} /></Fld>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-start" }}>
        <Fld label="Subject category" w={220}>
          <select value={knownCat ? l.subjectCategory : (l.subjectCategory ? "Other" : "")} disabled={ro}
            onChange={(e) => onPatch({ subjectCategory: e.target.value === "Other" ? " " : e.target.value })} style={inputStyle}>
            <option value="">— none</option>
            {cats.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {!knownCat && l.subjectCategory !== "" && l.subjectCategory !== undefined && (
            <input value={l.subjectCategory.trim()} disabled={ro} placeholder="Type a category"
              onChange={(e) => onPatch({ subjectCategory: e.target.value })} style={{ ...inputStyle, marginTop: 4 }} />
          )}
        </Fld>
        <Fld label="Reply of letter" w={160}>
          <select value={l.replyOfSerial || ""} disabled={ro} onChange={(e) => onReplyOf(e.target.value)} style={inputStyle}>
            <option value="">— not a reply</option>
            {list.filter((x) => x.id !== l.id).map((x) => <option key={x.id} value={x.serial}>{x.serial} · {x.subject || x.number || x.category}</option>)}
          </select></Fld>
        <Fld label="Referred to" w={210}>
          <select value={l.referredToPerson || ""} disabled={ro}
            onChange={(e) => onPatch({ referredToPerson: e.target.value, referredTo: e.target.value })} style={inputStyle}>
            <option value="">— nobody</option>
            {team.map((m) => <option key={m} value={m}>{m}</option>)}
          </select></Fld>
      </div>

      {!isEmp && <Fld label="Remark"><input value={l.remark || ""} onChange={(e) => onPatch({ remark: e.target.value })} style={inputStyle} /></Fld>}

      <div style={{ borderTop: `1px solid ${t.rule}`, paddingTop: 10 }}>
        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Action</div>

        {!isEmp && (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
            <Fld label="What is needed" w={160}>
              <select value={l.actionType || ""} onChange={(e) => {
                const v = e.target.value || null;
                onLog(v ? "action assigned" : "action cleared", v || "",
                  { actionType: v, actionStatus: v ? (l.actionStatus || "Pending") : null });
              }} style={inputStyle}>
                <option value="">— no action</option>
                {ACTION_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select></Fld>
            <div style={{ paddingBottom: 7 }}>
              {l.actionType
                ? <Pill fg={l.actionStatus === "Close" ? t.green : l.actionStatus === "Completed" ? t.blue : t.amber}
                    bg={l.actionStatus === "Close" ? t.greenSoft : l.actionStatus === "Completed" ? t.blueSoft : t.amberSoft}>{l.actionStatus || "Pending"}</Pill>
                : <span style={{ fontSize: 12, color: t.ink3 }}>nothing assigned</span>}
            </div>
            {l.actionType && !l.referredToPerson && <span style={{ fontSize: 11.5, color: t.red, paddingBottom: 9 }}>refer it to someone so it reaches their list</span>}
            {l.actionStatus === "Completed" && (
              <div style={{ display: "flex", gap: 6, paddingBottom: 4 }}>
                <button style={btnPrimary} onClick={() => onLog("approved", l.employeeRemark, { actionStatus: "Close" })}>Approve and close</button>
                <button style={{ ...btn, color: t.red }} onClick={() => onLog("rejected", "sent back", { actionStatus: "Pending" })}>Send back</button>
              </div>
            )}
          </div>
        )}

        {l.employeeRemark && (
          <div style={{ marginTop: 8, background: "#FAFBFA", border: `1px solid ${t.rule}`, borderRadius: 3, padding: 8, fontSize: 12.5 }}>
            <b style={{ color: t.ink3, fontWeight: 600 }}>{l.referredTo || "referred person"} wrote:</b> {l.employeeRemark}
          </div>
        )}

        {isEmp && l.actionType && l.actionStatus !== "Close" && (
          <div style={{ marginTop: 8 }}>
            <Fld label={`${l.actionType} — what did you do?`}>
              <textarea rows={3} value={remark} onChange={(e) => setRemark(e.target.value)}
                placeholder="Reply sent by letter no…, spoke to the EE on…" style={{ ...inputStyle, resize: "vertical" }} /></Fld>
            <button style={btnPrimary} disabled={!remark.trim()}
              onClick={() => { onLog("submitted", remark, { employeeRemark: remark, actionStatus: "Completed" }); onClose(); }}>
              Submit to DGM
            </button>
            {l.actionStatus === "Completed" && <span style={{ fontSize: 11.5, color: t.ink3, marginLeft: 8 }}>submitted — waiting for the DGM to close it</span>}
          </div>
        )}
        {isEmp && !l.actionType && <div style={{ fontSize: 12, color: t.ink3 }}>No action has been assigned on this letter.</div>}
      </div>

      {(l.history || []).length > 0 && (
        <div style={{ borderTop: `1px solid ${t.rule}`, paddingTop: 8 }}>
          <div style={{ fontSize: 11, color: t.ink3, marginBottom: 4 }}>History</div>
          {(l.history || []).map((h, i) => (
            <div key={i} style={{ fontSize: 11.5, color: t.ink2, padding: "1px 0" }}>
              <span style={{ fontVariantNumeric: "tabular-nums", color: t.ink3 }}>{fmt(h.on)}</span> <b style={{ fontWeight: 600 }}>{h.event}</b>
              {h.by ? <span style={{ color: t.deep }}> by {h.by}</span> : null}{h.note ? <span style={{ color: t.ink3 }}> — {h.note}</span> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- setup ---------- */
function Setup({ projects, setProjects, team, setTeam, former, profiles, setProfiles, changePerson, me, lib, setLib, tasks, onImport, onClearSeed }) {
  const [tab, setTab] = useState("projects");
  const subTabs = [["projects", "Projects"], ["team", "Team"], ["logins", "Logins"], ["library", "Activity list"], ["data", "Backup"]];
  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {subTabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ ...btn, background: tab === k ? t.deep : "#fff", color: tab === k ? "#fff" : t.ink, border: tab === k ? "none" : `1px solid ${t.rule}`, padding: "6px 12px", fontSize: 13 }}>{l}</button>
        ))}
      </div>
      {tab === "projects" && <ProjectsSetup projects={projects} setProjects={setProjects} />}
      {tab === "team" && <TeamSetup team={team} setTeam={setTeam} former={former} profiles={profiles} setProfiles={setProfiles} changePerson={changePerson} tasks={tasks} />}
      {tab === "logins" && <Logins team={team} former={former} me={me} changePerson={changePerson} />}
      {tab === "library" && <LibrarySetup lib={lib} setLib={setLib} team={team} />}
      {tab === "data" && <DataSetup onImport={onImport} onClearSeed={onClearSeed} />}
    </div>
  );
}

function ProjectsSetup({ projects, setProjects }) {
  const [name, setName] = useState(""); const [client, setClient] = useState("");
  const [show, setShow] = useState("live");
  const [filter, setFilter] = useState("");
  const upd = (id, o) => setProjects(projects.map((x) => (x.id === id ? { ...x, ...o } : x)));
  const laneLen = (p) => (p.laneLength !== undefined && p.laneLength !== "" ? Number(p.laneLength)
    : (Number(p.lengthKm) || 0) * (Number(p.propLanes) || 0));
  const list = treeOrder(projects.filter((p) => (show === "all" ? true : show === "live" ? !p.archived : p.archived)));
  const addPackage = (parent) => {
    const n = pkgsOf(projects, parent.id).length + 1;
    const inherit = (k) => (parent[k] !== undefined ? parent[k] : undefined);
    setProjects([...projects, {
      id: uid("p"), parentId: parent.id, name: `Package ${n}`,
      projNo: parent.projNo, folder: parent.folder, client: inherit("client"),
      category: inherit("category"), state: inherit("state"), taxPct: inherit("taxPct"),
      loa: inherit("loa"), duration: inherit("duration"), teamLeader: inherit("teamLeader"),
      signatory: inherit("signatory"), projState: "In progress", billMode: "common",
    }]);
  };
  const th = { padding: "6px 6px", fontSize: 11, color: t.ink3, textAlign: "left", fontWeight: 600 };

  // analysis
  const groupBy = (keyOf, from) => {
    const m = {};
    (from || projects).forEach((p) => {
      const k = keyOf(p);
      if (!k) return;
      m[k] = m[k] || { n: 0, km: 0, lane: 0, value: 0 };
      m[k].n++; m[k].km += Number(p.lengthKm) || 0; m[k].lane += laneLen(p);
      m[k].value += Number(p.contractValue) || 0;
    });
    return m;
  };
  const statusOf = (p) => p.projState || (p.archived ? "Completed" : "In progress");
  const byStatus = groupBy(statusOf);
  const scope = filter ? projects.filter((p) => statusOf(p) === filter) : projects;
  const byCategory = groupBy((p) => p.category || (/PMC/i.test(p.name) ? "PMC" : "DPR"), scope);
  const byClient = groupBy((p) => p.client, scope);
  const byState = groupBy((p) => p.state, scope);
  const laneLabel = (n) => (n ? `${n}-lane` : "");
  const byExisting = groupBy((p) => laneLabel(p.exLanes), scope);
  const byProposed = groupBy((p) => laneLabel(p.propLanes), scope);
  const laneSort = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => parseFloat(a[0]) - parseFloat(b[0])));
  const totKm = scope.reduce((s, p) => s + (Number(p.lengthKm) || 0), 0);
  const totLane = scope.reduce((s, p) => s + laneLen(p), 0);

  const Breakdown = ({ title, data, label, empty, order }) => {
    const entries = Object.entries(data);
    const sorted = order === "value" ? entries.sort((x, y) => y[1].value - x[1].value)
      : order === "km" ? entries.sort((x, y) => y[1].km - x[1].km) : entries;
    const tot = entries.reduce((s, [, v]) => ({ n: s.n + v.n, km: s.km + v.km, lane: s.lane + v.lane, value: s.value + v.value }), { n: 0, km: 0, lane: 0, value: 0 });
    const num2 = { padding: "5px 6px", textAlign: "right", fontVariantNumeric: "tabular-nums" };
    return (
      <div>
        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>{title}</div>
        {!entries.length ? <div style={{ fontSize: 12, color: t.ink3 }}>{empty}</div> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead><tr>
              <th style={th}>{label}</th><th style={{ ...th, textAlign: "right" }}>No.</th>
              <th style={{ ...th, textAlign: "right" }}>km</th><th style={{ ...th, textAlign: "right" }}>lane-km</th>
              <th style={{ ...th, textAlign: "right" }}>Fee value</th>
            </tr></thead>
            <tbody>
              {sorted.map(([k, v]) => (
                <tr key={k} style={{ borderTop: `1px solid ${t.rule}` }}>
                  <td style={{ padding: "5px 6px" }}>{k}</td>
                  <td style={num2}>{v.n}</td>
                  <td style={num2}>{v.km ? v.km.toFixed(1) : "—"}</td>
                  <td style={num2}>{v.lane ? v.lane.toFixed(1) : "—"}</td>
                  <td style={num2}>{v.value ? money(v.value) : "—"}</td>
                </tr>
              ))}
              <tr style={{ borderTop: `2px solid ${t.rule}`, fontWeight: 700 }}>
                <td style={{ padding: "5px 6px" }}>Total</td>
                <td style={num2}>{tot.n}</td>
                <td style={num2}>{tot.km ? tot.km.toFixed(1) : "—"}</td>
                <td style={num2}>{tot.lane ? tot.lane.toFixed(1) : "—"}</td>
                <td style={num2}>{money(tot.value)}</td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    );
  };

  return (
    <div>
      <Panel title="Portfolio analysis"
        note="Built from the road details below. Pick a status to see which states, categories and clients that status sits in."
        right={
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {["", ...PROJ_STATES].map((s) => (
              <button key={s || "all"} onClick={() => setFilter(s)}
                style={{ ...btn, fontSize: 12, padding: "5px 10px", background: filter === s ? t.deep : "#fff", color: filter === s ? "#fff" : t.ink, border: filter === s ? "none" : `1px solid ${t.rule}` }}>
                {s || "All"}{s ? ` (${(byStatus[s] || { n: 0 }).n})` : ` (${projects.length})`}
              </button>
            ))}
          </div>
        }>
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap", marginBottom: 14 }}>
          <Stat label={filter ? `${filter} projects` : "Projects"} value={scope.length} tone={filter ? t.deep : undefined} />
          <Stat label="Total road length" value={`${totKm.toFixed(1)} km`} />
          <Stat label="Total lane-length" value={`${totLane.toFixed(1)} lane-km`} tone={t.deep} />
          <Stat label="States covered" value={Object.keys(byState).length || "—"} />
          <Stat label="Fee value" value={money(scope.reduce((s, p) => s + (Number(p.contractValue) || 0), 0))} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(330px,1fr))", gap: 18 }}>
          <Breakdown title="By current status" data={byStatus} label="Status" order="value" empty="No statuses set yet." />
          <Breakdown title={filter ? `${filter} — by category` : "By category"} data={byCategory} label="Category" order="value" empty="No categories set yet." />
          <Breakdown title={filter ? `${filter} — by client` : "By client"} data={byClient} label="Client" order="value" empty="No clients set yet — set them in the table below." />
          <Breakdown title={filter ? `${filter} — by state` : "By state"} data={byState} label="State" order="km" empty="No states set yet — set them in the table below." />
          <Breakdown title={filter ? `${filter} — by existing lanes` : "By existing lanes"} data={laneSort(byExisting)} label="Existing" empty="No existing-lane figures set yet." />
          <Breakdown title={filter ? `${filter} — by proposed lanes` : "By proposed lanes"} data={laneSort(byProposed)} label="Proposed" empty="No proposed-lane figures set yet." />
        </div>
      </Panel>

      <div style={{ marginTop: 16 }}>
        <Panel title="Projects"
          note="Where a project number covers more than one road or package, press + pkg to add them. Each package gets its own stage checklist, its own RA bill schedule and its own reminders. Lane-length fills in as length × proposed lanes unless you type your own figure."
          right={
            <select value={show} onChange={(e) => setShow(e.target.value)} style={{ ...inputStyle, width: 160 }}>
              <option value="live">Live projects</option><option value="archived">Archived</option><option value="all">All</option>
            </select>}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr>
                <th style={{ ...th, width: 40 }}>Sr.</th>
                <th style={{ ...th, minWidth: 170 }}>Project</th>
                <th style={{ ...th, width: 104 }}>Project no.</th>
                <th style={{ ...th, width: 84 }}>Project code</th>
                <th style={{ ...th, width: 108 }}>Client</th>
                <th style={{ ...th, width: 92 }}>Category</th>
                <th style={{ ...th, width: 124 }}>State</th>
                <th style={{ ...th, width: 78 }}>Length km</th>
                <th style={{ ...th, width: 74 }}>Existing lanes</th>
                <th style={{ ...th, width: 74 }}>Proposed lanes</th>
                <th style={{ ...th, width: 84 }}>Lane-km</th>
                <th style={{ ...th, width: 118 }}>Current status</th>
                <th style={{ ...th, width: 116 }}>Billing</th>
                <th style={{ ...th, width: 190 }} />
              </tr></thead>
              <tbody>
                {list.map((p, si) => (
                  <tr key={p.id} style={{ borderTop: `1px solid ${t.rule}`, opacity: p.archived ? 0.6 : 1, background: isPkg(p) ? "#FAFBFA" : "transparent" }}>
                    <td style={{ padding: 3, color: t.ink3, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{si + 1}</td>
                    <td style={{ padding: 3, paddingLeft: isPkg(p) ? 20 : 3 }}>
                      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                        {isPkg(p) && <span style={{ color: t.ink3, fontSize: 12 }}>↳</span>}
                        <input value={p.name} onChange={(e) => upd(p.id, { name: e.target.value })} style={sm} />
                      </div>
                    </td>
                    <td style={{ padding: 3 }}><input value={p.projNo || ""} onChange={(e) => upd(p.id, { projNo: e.target.value })} style={sm} /></td>
                    <td style={{ padding: 3 }}><input value={p.folder || ""} placeholder="422A" onChange={(e) => upd(p.id, { folder: e.target.value })} style={{ ...sm, textAlign: "center" }} /></td>
                    <td style={{ padding: 3, verticalAlign: "top" }}><ClientPicker value={p.client} onChange={(v) => upd(p.id, { client: v })} /></td>
                    <td style={{ padding: 3 }}>
                      <select value={p.category || ""} onChange={(e) => upd(p.id, { category: e.target.value })} style={sm}>
                        <option value="">—</option>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></td>
                    <td style={{ padding: 3 }}>
                      <select value={p.state || ""} onChange={(e) => upd(p.id, { state: e.target.value })} style={sm}>
                        <option value="">—</option>{INDIAN_STATES.map((c) => <option key={c} value={c}>{c}</option>)}</select></td>
                    <td style={{ padding: 3 }}><input type="number" step="0.1" value={p.lengthKm ?? ""} onChange={(e) => upd(p.id, { lengthKm: e.target.value })} style={{ ...sm, textAlign: "right" }} /></td>
                    <td style={{ padding: 3 }}><input type="number" value={p.exLanes ?? ""} onChange={(e) => upd(p.id, { exLanes: e.target.value })} style={{ ...sm, textAlign: "center" }} /></td>
                    <td style={{ padding: 3 }}><input type="number" value={p.propLanes ?? ""} onChange={(e) => upd(p.id, { propLanes: e.target.value })} style={{ ...sm, textAlign: "center" }} /></td>
                    <td style={{ padding: 3 }}>
                      <input type="number" step="0.1" placeholder={laneLen(p) ? laneLen(p).toFixed(1) : ""} value={p.laneLength ?? ""} onChange={(e) => upd(p.id, { laneLength: e.target.value })} style={{ ...sm, textAlign: "right" }} /></td>
                    <td style={{ padding: 3 }}>
                      <select value={p.projState || ""} onChange={(e) => upd(p.id, { projState: e.target.value })} style={sm}>
                        <option value="">—</option>{PROJ_STATES.map((c) => <option key={c} value={c}>{c}</option>)}</select></td>
                    <td style={{ padding: 3 }}>
                      {isPkg(p) ? (
                        <select value={p.billMode || "common"} onChange={(e) => upd(p.id, { billMode: e.target.value })} style={sm}>
                          <option value="common">Common bill</option><option value="separate">Own bill</option></select>
                      ) : <span style={{ fontSize: 11, color: t.ink3 }}>—</span>}
                    </td>
                    <td style={{ padding: 3, textAlign: "right", whiteSpace: "nowrap" }}>
                      {!isPkg(p) && <button style={btn} onClick={() => addPackage(p)} title="Add a road or package under this project">+ pkg</button>}
                      <button style={{ ...btn, marginLeft: 4 }} onClick={() => upd(p.id, { archived: !p.archived })}>{p.archived ? "Restore" : "Archive"}</button>
                      <ConfirmButton style={{ marginLeft: 4 }}
                        title={`Delete ${p.name} and everything tracked against it`}
                        confirmLabel={pkgsOf(projects, p.id).length ? "Delete + packages?" : "Sure? Tap again"}
                        onConfirm={() => setProjects(projects.filter((x) => x.id !== p.id && x.parentId !== p.id))} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 14, borderTop: `1px solid ${t.rule}`, paddingTop: 12, display: "flex", gap: 8, alignItems: "flex-end" }}>
            <div style={{ flex: 1 }}><label style={{ fontSize: 11, color: t.ink3 }}>Add a project<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bhuj – Nakhatrana 4-laning" style={{ ...inputStyle, marginTop: 4 }} /></label></div>
            <div style={{ width: 150 }}><label style={{ fontSize: 11, color: t.ink3 }}>Client</label>
              <div style={{ marginTop: 4 }}><ClientPicker value={client} onChange={setClient} style={inputStyle} /></div></div>
            <button style={btnPrimary} onClick={() => { if (name.trim()) { setProjects([...projects, { id: uid("p"), name: name.trim(), client, projState: "In progress" }]); setName(""); } }}>Add project</button>
          </div>
        </Panel>
      </div>
    </div>
  );
}

const PROFILE_FIELDS = [
  ["role", "Designation", "text"],
  ["phone", "Contact", "text"],
  ["email", "Email", "text"],
  ["education", "Education", "text"],
  ["passing", "Month & year of passing", "month"],
  ["doj", "Date of joining", "date"],
  ["acNo", "Account no.", "text"],
];
// Fields that only make sense for someone on the payroll
const INTERNAL_ONLY = ["education", "passing", "doj", "acNo"];
const isExternal = (p) => !!(p && p.external);
const initials = (n) => String(n || "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
const avatarHue = (n) => {
  let h = 0;
  for (let i = 0; i < String(n).length; i++) h = (h * 31 + String(n).charCodeAt(i)) % 360;
  return h;
};
// months elapsed since a YYYY-MM or YYYY-MM-DD value, shown as years and months
const spanSince = (v) => {
  if (!v) return "";
  const [y, m] = String(v).split("-").map(Number);
  if (!y || !m) return "";
  const now = new Date();
  let months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
  if (months < 0) return "";
  const yy = Math.floor(months / 12), mm = months % 12;
  if (!yy) return `${mm} month${mm === 1 ? "" : "s"}`;
  return mm ? `${yy} yr ${mm} mo` : `${yy} yr`;
};
const monthLabelOf = (v) => {
  if (!v) return "";
  const [y, m] = String(v).split("-");
  if (!y || !m) return "";
  return `${new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", { month: "short" })} ${y}`;
};

// Rating from how promptly work is submitted against its due date.
const ratingsFrom = (tasks) => {
  const acc = {};
  const add = (who, delay) => {
    if (!who) return;
    acc[who] = acc[who] || { n: 0, sum: 0, onTime: 0, late: 0 };
    acc[who].n++; acc[who].sum += scoreDelay(delay);
    if (delay > 0) acc[who].late++; else acc[who].onTime++;
  };
  tasks.forEach((r) => {
    if (r.act && r.act.clerical) return;
    const hist = (r.history || []).filter((h) => (h.status === "Submitted" || h.status === "Approved") && h.due && h.actual);
    if (hist.length) hist.forEach((h) => add(h.by || r.doneBy || r.owner, netDelay(r, h.due, h.actual)));
    else if (DONE(r.status) && r.due && r.actual) add(r.doneBy || r.owner, netDelay(r));
  });
  const out = {};
  Object.entries(acc).forEach(([k, v]) => (out[k] = { ...v, avg: v.sum / v.n }));
  return out;
};
const NA = <span style={{ fontSize: 11.5, color: t.ink3, fontStyle: "italic" }}>n/a</span>;

function Avatar({ name, size = 40 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: size, flexShrink: 0,
      background: `hsl(${avatarHue(name)} 45% 42%)`, color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: 700, letterSpacing: 0.5,
    }}>{initials(name) || "?"}</div>
  );
}

function Stars({ value, size = 15 }) {
  if (!value) return <span style={{ fontSize: 11.5, color: t.ink3 }}>no submissions yet</span>;
  const full = Math.round(value);
  return (
    <span style={{ whiteSpace: "nowrap" }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} style={{ fontSize: size, color: n <= full ? t.amber : t.rule }}>★</span>
      ))}
      <span style={{ fontSize: 11.5, color: t.ink2, marginLeft: 5, fontVariantNumeric: "tabular-nums" }}>{value.toFixed(1)}</span>
    </span>
  );
}

function ProfileModal({ name, profile, onPatch, onClose, tasks, rating, gone }) {
  const p = profile || {};
  const ext = isExternal(p);
  const open = tasks.filter((r) => r.owner === name && isOpen(r.status)).length;
  const closed = tasks.filter((r) => r.owner === name && !isOpen(r.status)).length;
  return (
    <Modal title="Team member profile" onClose={onClose} width={520}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, paddingBottom: 14, borderBottom: `1px solid ${t.rule}` }}>
        <Avatar name={name} size={72} />
        <div style={{ fontSize: 17, fontWeight: 700 }}>{name}{gone ? <span style={{ fontSize: 12, color: t.ink3, fontWeight: 400 }}> · former</span> : null}</div>
        {p.email ? <a href={`mailto:${p.email}`} style={{ fontSize: 13, color: t.deep }}>{p.email}</a> : <span style={{ fontSize: 12, color: t.ink3 }}>no email on file</span>}
        {ext
          ? <Pill fg={t.ink2} bg="#F0F1EE">outside the organisation</Pill>
          : <>
              <Stars value={rating ? rating.avg : 0} size={17} />
              {rating ? <div style={{ fontSize: 11, color: t.ink3 }}>from {rating.n} submission{rating.n === 1 ? "" : "s"} · {rating.onTime} on time, {rating.late} late</div> : null}
            </>}
      </div>

      <div style={{ display: "flex", gap: 20, justifyContent: "center", padding: "12px 0", borderBottom: `1px solid ${t.rule}` }}>
        <Stat label="Open tasks" value={open} tone={open ? t.blue : undefined} />
        <Stat label="Closed" value={closed} tone={closed ? t.green : undefined} />
        {!ext && <Stat label="Total experience" value={spanSince(p.passing) || "—"} />}
        {!ext && <Stat label="In this office" value={spanSince(p.doj) || "—"} />}
      </div>

      <div style={{ paddingTop: 12 }}>
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, marginBottom: 12, background: "#FAFBFA", border: `1px solid ${t.rule}`, borderRadius: 3, padding: "8px 10px" }}>
          <input type="checkbox" checked={ext} onChange={(e) => onPatch({ external: e.target.checked })} />
          <span>Outside the organisation — an agency, sub-consultant or client-side person</span>
        </label>
        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Profile details</div>
        <div style={{ display: "grid", gap: 8 }}>
          {ext && (
            <label style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 12 }}>
              <span style={{ width: 160, color: t.ink3 }}>Organisation</span>
              <input value={p.org ?? ""} placeholder="firm, agency or department" onChange={(e) => onPatch({ org: e.target.value })} style={{ ...inputStyle, flex: 1 }} />
            </label>
          )}
          {PROFILE_FIELDS.filter(([k]) => !(ext && INTERNAL_ONLY.includes(k))).map(([k, lbl, type]) => (
            <label key={k} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 12 }}>
              <span style={{ width: 160, color: t.ink3 }}>{lbl}</span>
              <input type={type} value={p[k] ?? ""} placeholder="not provided"
                onChange={(e) => onPatch({ [k]: e.target.value })} style={{ ...inputStyle, flex: 1 }} />
              {k === "passing" && spanSince(p.passing) ? <span style={{ fontSize: 11.5, color: t.ink2, width: 90 }}>{spanSince(p.passing)}</span> : null}
              {k === "doj" && spanSince(p.doj) ? <span style={{ fontSize: 11.5, color: t.ink2, width: 90 }}>{spanSince(p.doj)}</span> : null}
            </label>
          ))}
        </div>
        <div style={{ fontSize: 11.5, color: t.ink3, marginTop: 10 }}>
          {ext
            ? "Experience and rating are not tracked for people outside the organisation. Tasks can still be assigned to them and show in the follow-up board."
            : "Total experience runs from the month of passing, and experience here from the date of joining — both update on their own. The rating is worked out from how promptly submissions land against their due dates."}
        </div>
      </div>
      <div style={{ marginTop: 14 }}><button style={btn} onClick={onClose}>Done</button></div>
    </Modal>
  );
}

function TeamSetup({ team, setTeam, former, profiles, setProfiles, changePerson, tasks }) {
  const [leaving, setLeaving] = useState(null);
  const [notice, setNotice] = useState(null);
  const act = async (change, said) => {
    setNotice(null);
    try { await changePerson(change); setNotice({ text: said }); } catch (e) { setNotice({ text: e.message, bad: true }); }
  };
  const [member, setMember] = useState("");
  const [addExt, setAddExt] = useState(false);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");
  const [viewing, setViewing] = useState(null);
  const sorted = [...team].sort((a, b) => a.localeCompare(b));
  const sortedFormer = [...(former || [])].sort((a, b) => a.localeCompare(b));
  const ratings = ratingsFrom(tasks);
  const load = (m) => tasks.filter((r) => r.owner === m && isOpen(r.status)).length;
  const doneBy = (m) => tasks.filter((r) => r.owner === m && !isOpen(r.status)).length;
  const prof = (m) => (profiles || {})[m] || {};
  const patchProf = (m, o) => setProfiles((all) => ({ ...(all || {}), [m]: { ...((all || {})[m] || {}), ...o } }));
  const th = { padding: "6px 8px", fontSize: 11, color: t.ink3, textAlign: "left", fontWeight: 600 };
  const cell = { padding: "6px 8px", fontSize: 12 };
  const dash = <span style={{ color: t.ink3 }}>—</span>;

  const Head = () => (
    <thead><tr>
      <th style={{ ...th, width: 40 }}>Sr.</th>
      <th style={{ ...th, minWidth: 170 }}>Name</th>
      <th style={{ ...th, width: 86 }}>Type</th>
      <th style={{ ...th, width: 150 }}>Designation</th>
      <th style={{ ...th, width: 120 }}>Contact</th>
      <th style={{ ...th, width: 190 }}>Email</th>
      <th style={{ ...th, width: 130 }}>Education</th>
      <th style={{ ...th, width: 90 }}>Passed</th>
      <th style={{ ...th, width: 92 }}>Total exp.</th>
      <th style={{ ...th, width: 96 }}>Joined</th>
      <th style={{ ...th, width: 92 }}>Exp. here</th>
      <th style={{ ...th, width: 140 }}>Rating</th>
      <th style={{ ...th, width: 120 }}>Tasks</th>
      <th style={{ ...th, width: 250 }} />
    </tr></thead>
  );

  const Row = ({ m, i, gone }) => {
    const p = prof(m);
    const rt = ratings[m];
    return (
      <tr style={{ borderTop: `1px solid ${t.rule}`, opacity: gone ? 0.7 : 1 }}>
        <td style={{ ...cell, color: t.ink3 }}>{i + 1}</td>
        <td style={{ padding: "6px 8px" }}>
          {editing === m
            ? <input value={draft} autoFocus onChange={(e) => setDraft(e.target.value)} style={{ ...sm, width: 200 }} />
            : (
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Avatar name={m} size={30} />
                <button onClick={() => setViewing(m)} style={{ border: "none", background: "none", padding: 0, font: `600 13px ${t.font}`, color: t.deep, cursor: "pointer", textAlign: "left" }}>{m}</button>
              </div>
            )}
        </td>
        <td style={cell}>
          {isExternal(p)
            ? <Pill fg={t.ink2} bg="#F0F1EE">external</Pill>
            : <Pill fg={t.deep} bg={t.deepSoft}>team</Pill>}
        </td>
        <td style={cell}>{isExternal(p) ? (p.org || p.role || dash) : (p.role || dash)}</td>
        <td style={cell}>{p.phone || dash}</td>
        <td style={cell}>{p.email || dash}</td>
        <td style={cell}>{isExternal(p) ? NA : (p.education || dash)}</td>
        <td style={cell}>{isExternal(p) ? NA : (monthLabelOf(p.passing) || dash)}</td>
        <td style={cell}>{isExternal(p) ? NA : (spanSince(p.passing) || dash)}</td>
        <td style={cell}>{isExternal(p) ? NA : (p.doj ? fmt(p.doj) : dash)}</td>
        <td style={cell}>{isExternal(p) ? NA : (spanSince(p.doj) || dash)}</td>
        <td style={cell}>{isExternal(p) ? NA : <Stars value={rt ? rt.avg : 0} />}</td>
        <td style={{ ...cell, color: t.ink3 }}>{load(m) ? `${load(m)} open` : "—"}{doneBy(m) ? ` · ${doneBy(m)} closed` : ""}</td>
        <td style={{ padding: "6px 8px", textAlign: "right", whiteSpace: "nowrap" }}>
          {editing === m ? (
            <>
              <button style={btn} onClick={() => { const to = draft.trim(); setEditing(null); if (to && to !== m) act(() => people.rename(m, to), `${m} is now ${to} everywhere, the login included.`); }}>Save</button>
              <button style={{ ...btn, marginLeft: 4 }} onClick={() => setEditing(null)}>Cancel</button>
            </>
          ) : gone ? (
            <>
              <button style={btn} onClick={() => setViewing(m)}>Profile</button>
              <button style={{ ...btn, marginLeft: 4 }} onClick={() => act(() => people.back(m), `${m} is back in the team, and their login works again.`)}>Bring back</button>
            </>
          ) : (
            <>
              <button style={btn} onClick={() => setViewing(m)}>Profile</button>
              <button style={{ ...btn, marginLeft: 4 }} onClick={() => { setEditing(m); setDraft(m); }}>Rename</button>
              <button style={{ ...btn, marginLeft: 4 }} onClick={() => setLeaving(m)}>Replace / left</button>
            </>
          )}
        </td>
      </tr>
    );
  };

  return (
    <div>
      {notice && (
        <div role="status" style={{ background: notice.bad ? t.redSoft : t.greenSoft, color: notice.bad ? t.red : t.green, borderRadius: 4, padding: "8px 12px", fontSize: 13, marginBottom: 12 }}>{notice.text}</div>
      )}
      {leaving && (
        <ReplacePerson name={leaving} open={load(leaving)} team={team} changePerson={changePerson}
          onClose={() => setLeaving(null)} onDone={(text) => { setLeaving(null); setNotice({ text }); }} />
      )}
      <Panel title="Team"
        note="Tap a name to fill in their profile; the details show here once saved. Mark anyone from outside the organisation as external — they can still hold tasks, but experience and rating do not apply to them. Rating comes from how late the submission was against its due date: same day or early scores 5, one to three days late 4, four to six 3, seven to nine 2, ten or more 1.">
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <Head />
            <tbody>{sorted.map((m, i) => <Row key={m} m={m} i={i} />)}</tbody>
          </table>
        </div>
        <div style={{ marginTop: 14, borderTop: `1px solid ${t.rule}`, paddingTop: 12, display: "flex", gap: 8, alignItems: "flex-end" }}>
          <div style={{ flex: 1, maxWidth: 360 }}><label style={{ fontSize: 11, color: t.ink3 }}>Add a person or a team<input value={member} onChange={(e) => setMember(e.target.value)} placeholder="e.g. Nikunj / Hydro Team" style={{ ...inputStyle, marginTop: 4 }} /></label></div>
          <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12, color: t.ink2, paddingBottom: 8 }}>
            <input type="checkbox" checked={addExt} onChange={(e) => setAddExt(e.target.checked)} /> outside the organisation
          </label>
          <button style={btnPrimary} onClick={() => {
            const v = member.trim();
            if (v && !team.includes(v)) {
              setTeam([...team, v]);
              if (addExt) patchProf(v, { external: true });
              setMember(""); setAddExt(false); setViewing(v);
            }
          }}>Add</button>
        </div>
      </Panel>

      {sortedFormer.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <Panel title={`Former members — ${sortedFormer.length}`}
            note="Kept so past work stays attributable. They no longer appear as options when assigning, but their completed tasks still carry their name and their profile stays on file.">
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <Head />
                <tbody>{sortedFormer.map((m, i) => <Row key={m} m={m} i={i} gone />)}</tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      {viewing && (
        <ProfileModal name={viewing} profile={prof(viewing)} tasks={tasks} rating={ratings[viewing]}
          gone={(former || []).includes(viewing)}
          onPatch={(o) => patchProf(viewing, o)} onClose={() => setViewing(null)} />
      )}
    </div>
  );
}

function LibrarySetup({ lib, setLib, team }) {
  const [sid, setSid] = useState(lib.stages[0] ? lib.stages[0].id : "");
  const [newTask, setNewTask] = useState("");
  const rows = lib.tasks.filter((x) => x.stage === sid && !x.parent);
  const kids = (id) => lib.tasks.filter((x) => x.parent === id);

  const renumber = (tasks) => {
    const out = [...tasks];
    lib.stages.forEach((s) => {
      let n = 0;
      out.filter((x) => x.stage === s.id && !x.parent).forEach((p) => {
        n += 1; p.code = `${s.no}.${n}`;
        let k = 0;
        out.filter((x) => x.parent === p.id).forEach((c) => { k += 1; c.code = `${p.code}.${k}`; });
      });
    });
    return out;
  };
  const commit = (tasks) => setLib({ ...lib, tasks: renumber(tasks.map((x) => ({ ...x }))) });
  const rename = (id, name) => setLib({ ...lib, tasks: lib.tasks.map((x) => x.id === id ? { ...x, name } : x) });
  const setField = (id, o) => setLib({ ...lib, tasks: lib.tasks.map((x) => (x.id === id ? { ...x, ...o } : x)) });
  const fillSuggested = () => setLib({
    ...lib,
    tasks: lib.tasks.map((x) => (x.owner ? x : { ...x, owner: suggestOwner(x.name) || x.owner })),
  });
  const remove = (id) => commit(lib.tasks.filter((x) => x.id !== id && x.parent !== id));
  const addSub = (pid) => {
    const idx = lib.tasks.findIndex((x) => x.id === pid);
    const after = lib.tasks.filter((x) => x.parent === pid).length;
    const copy = [...lib.tasks];
    copy.splice(idx + 1 + after, 0, { id: uid("t"), stage: sid, group: (lib.tasks[idx] || {}).group || null, parent: pid, code: "", name: "New sub-task" });
    commit(copy);
  };
  const move = (id, dir) => {
    const inStage = lib.tasks.filter((x) => x.stage === sid);
    const others = lib.tasks.filter((x) => x.stage !== sid);
    const at = lib.tasks.findIndex((x) => x.stage === sid);
    const blocks = inStage.filter((x) => !x.parent).map((p) => [p, ...inStage.filter((c) => c.parent === p.id)]);
    const i = blocks.findIndex((b) => b[0].id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= blocks.length) return;
    const swap = blocks[i]; blocks[i] = blocks[j]; blocks[j] = swap;
    const out = [...others];
    out.splice(at, 0, ...blocks.flat());
    commit(out);
  };

  return (
    <Panel title="Activity list"
      note="The master checklist every project follows. Category groups activities for the category-status review; it is not shown on the stage checklist. Set the person who normally does each activity and the days usually allowed — then on a project you only pick a status and the owner, date and due fill in by themselves."
      right={<button style={btn} onClick={fillSuggested}>Fill blank assignees from the work distribution</button>}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {lib.stages.map((s) => (
          <button key={s.id} onClick={() => setSid(s.id)} style={{ ...btn, background: sid === s.id ? t.deepSoft : "#fff", borderColor: sid === s.id ? t.deep : t.rule, fontWeight: sid === s.id ? 700 : 400 }}>{s.no} · {s.name}</button>
        ))}
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead><tr style={{ color: t.ink3, fontSize: 11, textAlign: "left" }}>
          <th style={{ padding: "5px 4px", width: 54 }}>No.</th>
          <th style={{ padding: "5px 4px" }}>Activity</th>
          <th style={{ padding: "5px 4px", width: 88 }}>Group</th>
          <th style={{ padding: "5px 4px", width: 190 }}>Heading</th>
          <th style={{ padding: "5px 4px", width: 140 }}>Standard assignee</th>
          <th style={{ padding: "5px 4px", width: 62 }}>Days</th>
          <th style={{ padding: "5px 4px", width: 210 }} />
        </tr></thead>
        <tbody>
          {rows.map((a) => (
            <React.Fragment key={a.id}>
              <tr style={{ borderTop: `1px solid ${t.rule}` }}>
                <td style={{ padding: 4, width: 54, color: t.ink3, fontSize: 12 }}>{a.code}</td>
                <td style={{ padding: 4 }}><input value={a.name} onChange={(e) => rename(a.id, e.target.value)} style={sm} /></td>
                <td style={{ padding: 4, width: 88 }}>
                  <input value={a.group || ""} placeholder="group" onChange={(e) => setLib({ ...lib, tasks: lib.tasks.map((x) => x.id === a.id ? { ...x, group: e.target.value || null } : x) })} style={sm} /></td>
                <td style={{ padding: 4, width: 190, verticalAlign: "top" }}>
                  <HeadPicker a={a} onChange={(v) => setField(a.id, { head: v })} /></td>
                <td style={{ padding: 4, width: 140 }}>
                  <select value={a.owner || ""} onChange={(e) => setField(a.id, { owner: e.target.value })} style={sm}>
                    <option value="">{suggestOwner(a.name) ? `— ${suggestOwner(a.name)} (suggested)` : "— none"}</option>
                    {team.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select></td>
                <td style={{ padding: 4, width: 62 }}>
                  {a.clerical ? <div style={{ textAlign: "center", color: t.ink3, fontSize: 12 }}>—</div>
                    : <input type="number" min="0" placeholder="days" value={a.days ?? ""} onChange={(e) => setField(a.id, { days: e.target.value })} style={{ ...sm, textAlign: "center" }} />}
                </td>
                <td style={{ padding: 4, width: 210, textAlign: "right", whiteSpace: "nowrap" }}>
                  <button style={btn} onClick={() => move(a.id, -1)} title="Move up">↑</button>
                  <button style={{ ...btn, marginLeft: 3 }} onClick={() => move(a.id, 1)} title="Move down">↓</button>
                  <button style={{ ...btn, marginLeft: 3 }} onClick={() => addSub(a.id)}>+ sub</button>
                  <ConfirmButton label="Remove" style={{ marginLeft: 3 }}
                    confirmLabel="Remove from all projects?"
                    onConfirm={() => remove(a.id)} />
                </td>
              </tr>
              {kids(a.id).map((c) => (
                <tr key={c.id} style={{ borderTop: `1px solid ${t.rule}`, background: "#FBFCFB" }}>
                  <td style={{ padding: 4, paddingLeft: 22, color: t.ink3, fontSize: 12 }}>{c.code}</td>
                  <td style={{ padding: 4, paddingLeft: 22 }}><input value={c.name} onChange={(e) => rename(c.id, e.target.value)} style={sm} /></td>
                  <td />
                  <td style={{ padding: 4, verticalAlign: "top" }}>
                    <HeadPicker a={c} onChange={(v) => setField(c.id, { head: v })} /></td>
                  <td style={{ padding: 4 }}>
                    <select value={c.owner || ""} onChange={(e) => setField(c.id, { owner: e.target.value })} style={sm}>
                      <option value="">{suggestOwner(c.name) ? `— ${suggestOwner(c.name)} (suggested)` : "— none"}</option>
                      {team.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select></td>
                  <td style={{ padding: 4 }}>
                    <input type="number" min="0" placeholder="days" value={c.days ?? ""} onChange={(e) => setField(c.id, { days: e.target.value })} style={{ ...sm, textAlign: "center" }} /></td>
                  <td style={{ padding: 4, textAlign: "right" }}>
                    <button style={{ ...btn, color: t.red }} onClick={() => remove(c.id)}>Remove</button>
                  </td>
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 14, borderTop: `1px solid ${t.rule}`, paddingTop: 12, display: "flex", gap: 8, alignItems: "flex-end" }}>
        <div style={{ flex: 1 }}><label style={{ fontSize: 11, color: t.ink3 }}>Add an activity to this stage<input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="e.g. Drone survey of bypass section" style={{ ...inputStyle, marginTop: 4 }} /></label></div>
        <button style={btnPrimary} onClick={() => {
          const v = newTask.trim(); if (!v) return;
          commit([...lib.tasks, { id: uid("t"), stage: sid, group: null, parent: null, code: "", name: v }]);
          setNewTask("");
        }}>Add activity</button>
      </div>
    </Panel>
  );
}

function DataSetup({ onImport, onClearSeed }) {
  const fileRef = useRef(null);
  const [msg, setMsg] = useState("");
  return (
    <Panel title="Backup and restore" note="Everything is stored inside this artifact. Download a copy with the Back up button in the header, and restore it here if you need to.">
      <button style={btn} onClick={() => fileRef.current.click()}>Restore from a backup file</button>
      <input ref={fileRef} type="file" accept="application/json" style={{ display: "none" }} onChange={(e) => {
        const f = e.target.files[0]; if (!f) return;
        const rd = new FileReader();
        rd.onload = () => { try { onImport(JSON.parse(rd.result)); setMsg("Backup restored."); } catch { setMsg("That file could not be read. Pick a backup downloaded from this app."); } };
        rd.readAsText(f);
      }} />
      {msg && <div style={{ marginTop: 10, fontSize: 12, color: msg.startsWith("Backup") || msg.startsWith("Removed") ? t.green : t.red }}>{msg}</div>}
      <div style={{ marginTop: 16, borderTop: `1px solid ${t.rule}`, paddingTop: 12 }}>
        <div style={{ fontSize: 12, color: t.ink3, marginBottom: 8, maxWidth: 620 }}>
          The app originally shipped with billing data read from your spreadsheets — historic bills, payment schedules and excess figures. If any of that was saved before, this removes it. Payment stages, excess items and RA bills you entered yourself are left alone.
        </div>
        <ConfirmButton label="Remove the pre-loaded billing data" confirmLabel="Sure? Tap again"
          onConfirm={() => setMsg(onClearSeed())} />
      </div>
    </Panel>
  );
}

function exportAll(payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `dpr-control-backup-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}
