import React, { useState } from 'react';
import { Col, Dropdown, DropdownMenu, DropdownToggle, Nav, NavItem, NavLink, Row, TabContent, TabPane } from 'reactstrap';
import { Link } from 'react-router-dom';
import classnames from 'classnames';

//import images
import avatar2 from "../../assets/images/users/avatar-2.jpg";
import avatar8 from "../../assets/images/users/avatar-8.jpg";
import avatar3 from "../../assets/images/users/avatar-3.jpg";
import avatar6 from "../../assets/images/users/avatar-6.jpg";
import bell from "../../assets/images/svg/bell.svg";

//SimpleBar
import SimpleBar from "simplebar-react";
import { useSelector } from 'react-redux';
import { use } from 'react';

const NotificationDropdown = () => {
    const {notifications}=useSelector(state=>state.notification);
 
    //Dropdown Toggle
    const [isNotificationDropdown, setIsNotificationDropdown] = useState(false);
    const toggleNotificationDropdown = () => {
        setIsNotificationDropdown(!isNotificationDropdown);
    };
 const getEmployeeColor = (employeeId) => {
    const colors = [
      "#FF8E9E", // Pink
      "#B6D8D1", // Mint
      "#FFB084", // Orange
      "#F4E7B3", // Yellow
      "#A5B8E0", // Blue
      "#E8C5E5", // Purple
    ];
    return colors[(employeeId - 1) % colors.length];
  };
  const formatTime = (str) => {
  const { h, min } = parseUTC(str);
  return `${String(h).padStart(2,"0")}:${String(min).padStart(2,"0")}`;
};

 const parseUTC = (str) => {
  const [datePart, timePart] = str.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const [h, min] = timePart.split(":").map(Number);
  return { y, m: m - 1, d, h, min };
};
    //Tab 
    const [activeTab, setActiveTab] = useState('1');
    const toggleTab = (tab) => {
        if (activeTab !== tab) {
            setActiveTab(tab);
        }
    };
    return (
        <React.Fragment>
            <Dropdown isOpen={isNotificationDropdown} toggle={toggleNotificationDropdown} className="topbar-head-dropdown ms-1 header-item">
                <DropdownToggle type="button" tag="button" className="btn btn-icon btn-topbar btn-ghost-secondary rounded-circle">
                    <i className='bx bx-bell fs-22'></i>
                    <span
                        className="position-absolute topbar-badge fs-10 translate-middle badge rounded-pill bg-danger">3<span
                            className="visually-hidden">unread messages</span></span>
                </DropdownToggle>
                <DropdownMenu className="dropdown-menu-lg dropdown-menu-end p-0">
                    <div className="dropdown-head bg-primary bg-pattern rounded-top">
                        <div className="p-3">
                            <Row className="align-items-center">
                                <Col>
                                    <h6 className="m-0 fs-16 fw-semibold text-white"> Notifications </h6>
                                </Col>
                                <div className="col-auto dropdown-tabs">
                                    <span className="badge bg-light-subtle text-body fs-13"> 4 New</span>
                                </div>
                            </Row>
                        </div>

                       

                    </div>

                  <TabPane tabId="1" className="py-2 ps-2">
    <SimpleBar style={{ maxHeight: "300px" }} className="pe-2">

        {notifications && notifications.slice(-3).reverse().map((booking) => {

            const createdDate = new Date(booking.created_at);
            const now = new Date();
            const diffMs = Math.max(0, now - createdDate);
            const diffMins = Math.floor(diffMs / 60000);

            const timeAgo =
                diffMins < 60
                    ? `${diffMins} min ago`
                    : diffMins < 1440
                        ? `${Math.floor(diffMins / 60)} hours ago`
                        : `${Math.floor(diffMins / 1440)} days ago`;

            return (
                <div key={booking.id} className="text-reset notification-item d-block dropdown-item position-relative">
                    <div className="d-flex">

                        <div
                            className="avatar-xs me-3"
                            style={{
                                width: "40px",
                                height: "40px",
                                borderRadius: "50%",
                                backgroundColor: getEmployeeColor(booking.employee_id),
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "white",
                                fontWeight: "bold",
                                fontSize: "18px"
                            }}
                        >
                            {booking.customer_name.charAt(0).toUpperCase()}
                        </div>

                        <div className="flex-grow-1">
                            <h6 className="mt-0 mb-1 fs-13 fw-semibold">
                                {booking.customer_name}
                            </h6>

                            <div className="fs-13 text-muted">
                                <p className="mb-1">
                                    booked an appointment
                                </p>
                                <p className="mb-0 text-muted small">
                                    at {formatTime(booking.booking_time)}
                                </p>
                            </div>

                            <p className="mb-0 fs-11 fw-medium text-uppercase text-muted">
                                <span><i className="mdi mdi-clock-outline"></i> {timeAgo}</span>
                            </p>
                        </div>

                    </div>
                </div>
            );
        })}

        {notifications?.length === 0 && (
            <div className="text-center py-3 text-muted">
                No notifications
            </div>
        )}

    </SimpleBar>
</TabPane>

                </DropdownMenu>
            </Dropdown>
        </React.Fragment>
    );
};

export default NotificationDropdown;