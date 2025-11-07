import React, { useEffect, useState, useRef } from "react";
import PropTypes from "prop-types";
import axios from "axios";

//Import Icons
import FeatherIcon from "feather-icons-react";

import {
  Card,
  CardBody,
  Container,
  Form,
  FormFeedback,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Col,
  Button
} from "reactstrap";

import * as Yup from "yup";
import { useFormik } from "formik";

import BreadCrumb from "../../../Components/Common/BreadCrumb";
import { useDispatch } from "react-redux";
import { setNotifications } from "../../../slices/notifications/reducer";

// API Base URL
const API_BASE_URL = "https://react-test255.revelop.dev/api";

const Calender = () => {
  const dispatch=useDispatch()
  const [employees, setEmployees] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [modal, setModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(true);

  const modalRef = useRef(null);
  const hours = Array.from({ length: 24 }, (_, i) => i);

  // Get token from localStorage
  const getToken = () => {
    return localStorage.getItem("token");
  };

  // Axios instance with token
  const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Add token to requests
  axiosInstance.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Handle click outside modal
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        if (modal) {
          toggle();
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [modal]);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [employeesRes, bookingsRes, servicesRes] = await Promise.all([
          axiosInstance.get("/admin/employees"),
          axiosInstance.get("/admin/bookings"),
          axiosInstance.get("/admin/services"),
        ])
        console.log(bookingsRes)
        setEmployees(employeesRes.data.data || []);
        setBookings(bookingsRes.data.data || []);
        setServices(servicesRes.data.data || []);
        dispatch(setNotifications(bookingsRes.data.data))
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Get color for each employee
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

  // Format date
  const formatDate = (date) => {
    return date.toLocaleDateString("en-GB", { 
      weekday: "short", 
      day: "numeric", 
      month: "short" 
    });
  };

  // // Format time
  // const formatTime = (dateString) => {
  //   const date = new Date(dateString);
  //   return date.toLocaleTimeString("en-GB", {
  //     hour: "2-digit",
  //     minute: "2-digit",
  //   });
  // };

  // Change date
  const changeDate = (direction) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + direction);
    setSelectedDate(newDate);
  };

  // Go to today
  const goToToday = () => setSelectedDate(new Date());

  // Calculate booking position on calendar
const getBookingPosition = (booking) => {
  const { h, min } = parseUTC(booking.booking_time);
  const totalMinutes = h * 60 + min;
  return totalMinutes * (80 / 60);
};


  // Calculate booking height
  const getBookingHeight = (booking) => {
    const service = services.find(s => s.id === booking.service_id);
    const duration = service?.duration || 30;
    return duration * (80 / 60); // 80px per hour
  };

  // Filter bookings for selected date
  const filteredBookings = bookings.filter((b) => {
    const bookingDate = new Date(b.booking_time);
    return (
      bookingDate.getFullYear() === selectedDate.getFullYear() &&
      bookingDate.getMonth() === selectedDate.getMonth() &&
      bookingDate.getDate() === selectedDate.getDate()
    );
  });

  const toggle = () => {
    if (modal) {
      setModal(false);
      setSelectedEvent(null);
      setIsEdit(false);
      validation.resetForm();
    } else {
      setModal(true);
    }
  };

  const handleEventClick = (booking) => {
    setSelectedEvent(booking);
    setIsEdit(true);
    toggle();
  };

  const handleDeleteEvent = async () => {
    try {
      await axiosInstance.delete(`/admin/bookings/${selectedEvent.id}`);
      
      // Refresh bookings
      const bookingsRes = await axiosInstance.get("/admin/bookings");
      setBookings(bookingsRes.data.data || []);
      
      toggle();
    } catch (error) {
      console.error("Error deleting booking:", error);
    }
  };

  // Form validation
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      customer_name: (selectedEvent && selectedEvent.customer_name) || "",
      customer_phone: (selectedEvent && selectedEvent.customer_phone) || "",
      service_id: (selectedEvent && selectedEvent.service_id) || "",
      employee_id: (selectedEvent && selectedEvent.employee_id) || "",
      booking_time: (selectedEvent && selectedEvent.booking_time) || "",
    },

    validationSchema: Yup.object({
      customer_name: Yup.string().required("Please enter customer name"),
      customer_phone: Yup.string()
        .required("Please enter customer phone")
        .matches(/^\+?\d{10,15}$/, "Invalid phone number"),
      service_id: Yup.string().required("Please select a service"),
      employee_id: Yup.string().required("Please select an employee"),
      booking_time: Yup.string().required("Please select date and time"),
    }),

    onSubmit: async (values) => {
      try {
        if (isEdit) {
          // Update booking
          await axiosInstance.put(`/admin/bookings/${selectedEvent.id}`, values);
        } else {
          // Add new booking
          await axiosInstance.post("/admin/bookings", values);
        }

        // Refresh bookings
        const bookingsRes = await axiosInstance.get("/admin/bookings");
        setBookings(bookingsRes.data.data || []);

        validation.resetForm();
        toggle();
      } catch (error) {
        console.error("Error saving booking:", error);
      }
    },
  });

  // Calendar mini view
  const currentMonth = selectedDate.getMonth();
  const currentYear = selectedDate.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  const changeMonth = (direction) => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setSelectedDate(newDate);
  };

  const changeYear = (direction) => {
    const newDate = new Date(selectedDate);
    newDate.setFullYear(newDate.getFullYear() + direction);
    setSelectedDate(newDate);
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

  if (loading) {
    return (
      <div className="page-content">
        <Container fluid>
          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "400px" }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  document.title = "Calendar | Salon Management Dashboard";

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <BreadCrumb title="Calendar" pageTitle="Apps" />
          <Row>
            <Col xs={12}>
              <Row>
                {/* Sidebar */}
                <Col xl={3}>
                  {/* Mini Calendar */}
              {/* Mini Calendar */}
<Card>
  <CardBody>
    <div className="rounded p-3" style={{ backgroundColor: '#FF8A65' }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex gap-1">
          <Button color="link" className="text-white p-0 fs-5" onClick={() => changeYear(-1)}>«</Button>
          <Button color="link" className="text-white p-0 fs-4" onClick={() => changeMonth(-1)}>‹</Button>
        </div>

        <h6 className="text-white mb-0 text-center flex-grow-1 fw-bold">
          {monthNames[currentMonth]} <span className="text-warning">{currentYear}</span>
        </h6>

        <div className="d-flex gap-1">
          <Button color="link" className="text-white p-0 fs-4" onClick={() => changeMonth(1)}>›</Button>
          <Button color="link" className="text-white p-0 fs-5" onClick={() => changeYear(1)}>»</Button>
        </div>
      </div>

      <div className="row g-1 text-center text-white small mb-2">
        <div className="col">Mo</div>
        <div className="col">Tu</div>
        <div className="col">We</div>
        <div className="col">Th</div>
        <div className="col">Fr</div>
        <div className="col">Sa</div>
        <div className="col">Su</div>
      </div>

      <div className="row g-1 text-center text-white small">
        {[...Array(firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1)].map((_, i) => (
          <div key={`empty-${i}`} className="col"></div>
        ))}
        {[...Array(daysInMonth)].map((_, i) => {
          const day = i + 1;
          const today = new Date();
          const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
          const isSelected = selectedDate.getDate() === day && selectedDate.getMonth() === currentMonth && selectedDate.getFullYear() === currentYear;

          return (
            <div key={day} className="col">
              <div
                onClick={() => setSelectedDate(new Date(currentYear, currentMonth, day))}
                className={`p-2 rounded-circle d-inline-block ${
                  isSelected 
                    ? "bg-white text-primary fw-bold shadow-sm" 
                    : isToday 
                    ? "bg-light text-dark border border-primary fw-bold" 
                    : "text-white hover-bg-white hover-text-primary"
                }`}
                style={{ 
                  cursor: "pointer", 
                  width: '32px', 
                  height: '32px',
                  lineHeight: '20px',
                  transition: 'all 0.2s'
                }}
              >
                {day}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </CardBody>
</Card>

                  {/* Notifications */}
         
                  {/* Add Booking Button */}
                  <Button 
                    color="primary" 
                    className="w-100"
                    onClick={() => {
                      setIsEdit(false);
                      setSelectedEvent(null);
                      toggle();
                    }}
                  >
                    <i className="mdi mdi-plus me-1"></i>
                    Add Booking
                  </Button>
                </Col>

                {/* Calendar View */}
                <Col xl={9}>
                  <Card>
                    <CardBody>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <div className="d-flex align-items-center gap-3">
                          <Button color="link" onClick={() => changeDate(-1)}>‹</Button>
                          <h5 className="mb-0">{formatDate(selectedDate)}</h5>
                          <Button color="link" onClick={() => changeDate(1)}>›</Button>
                        </div>
                        <Button color="primary" onClick={goToToday}>Today</Button>
                      </div>

                      {/* Calendar Grid */}
                      <div style={{ overflowX: "auto" }}>
                        <div className="d-flex border-top border-start">
                          {/* Time Column */}
                          <div className="border-end" style={{ width: "80px", flexShrink: 0 }}>
                            <div 
                              className="text-center fw-semibold py-3 border-bottom"
                              style={{ height: "80px" }}
                            >
                              Time
                            </div>
                            {hours.map((hour) => (
                              <div 
                                key={hour} 
                                className="text-center border-bottom"
                                style={{ height: "80px", paddingTop: "8px" }}
                              >
                                <span className="text-muted small">
                                  {hour.toString().padStart(2, "0")}:00
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Employee Columns */}
                          {employees.map((emp) => (
                            <div 
                              key={emp.id} 
                              className="flex-fill border-end position-relative"
                              style={{ minWidth: "150px" }}
                            >
                              {/* Employee Header */}
                              <div 
                                className="text-center py-2 border-bottom"
                                style={{ height: "80px" }}
                              >
                                <div 
                                  className="mx-auto mb-2"
                                  style={{
                                    width: "48px",
                                    height: "48px",
                                    borderRadius: "50%",
                                    background: `linear-gradient(135deg, ${getEmployeeColor(emp.id)}, ${getEmployeeColor(emp.id)}dd)`,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "white",
                                    fontWeight: "600"
                                  }}
                                >
                                  {emp.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="fw-semibold small">{emp.name}</div>
                              </div>

                              {/* Hour Cells */}
                              {hours.map((hour) => (
                                <div 
                                  key={hour} 
                                  className="border-bottom"
                                  style={{ height: "80px" }}
                                ></div>
                              ))}

                              {/* Bookings */}
                              {filteredBookings
                                .filter((booking) => booking.employee_id === emp.id)
                                .map((booking) => {
                                  const service = services.find(s => s.id === booking.service_id);
                                  const top = getBookingPosition(booking);
                                  const height = getBookingHeight(booking);

                                  return (
                                    <div
                                      key={booking.id}
                                      className="position-absolute rounded p-2 text-white small"
                                      style={{
                                        top: `${80 + top}px`,
                                        left: "4px",
                                        right: "4px",
                                        height: `${height}px`,
                                        backgroundColor: getEmployeeColor(booking.employee_id),
                                        cursor: "pointer",
                                        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                                        overflow: "hidden"
                                      }}
                                      onClick={() => handleEventClick(booking)}
                                    >
                                      <div className="fw-semibold">{booking.customer_name}</div>
                                      <div className="d-flex justify-content-between">
                                        <span>{formatTime(booking.booking_time)}</span>
                                        <span>{service?.title}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                </Col>
              </Row>

              {/* Booking Modal */}
              <Modal isOpen={modal} centered size="md">
                <div ref={modalRef}>
                  <ModalHeader toggle={toggle}>
                    {isEdit ? "Edit Booking" : "Add New Booking"}
                  </ModalHeader>
                  <ModalBody>
                    <Form onSubmit={(e) => { e.preventDefault(); validation.handleSubmit(); }}>
                      <div className="mb-3">
                        <Label>Customer Name</Label>
                        <Input
                          name="customer_name"
                          type="text"
                          placeholder="Enter customer name"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.customer_name || ""}
                          invalid={validation.touched.customer_name && validation.errors.customer_name}
                        />
                        {validation.touched.customer_name && validation.errors.customer_name && (
                          <FormFeedback type="invalid">{validation.errors.customer_name}</FormFeedback>
                        )}
                      </div>

                      <div className="mb-3">
                        <Label>Customer Phone</Label>
                        <Input
                          name="customer_phone"
                          type="text"
                          placeholder="Enter phone number"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.customer_phone || ""}
                          invalid={validation.touched.customer_phone && validation.errors.customer_phone}
                        />
                        {validation.touched.customer_phone && validation.errors.customer_phone && (
                          <FormFeedback type="invalid">{validation.errors.customer_phone}</FormFeedback>
                        )}
                      </div>

                      <div className="mb-3">
                        <Label>Service</Label>
                        <Input
                          name="service_id"
                          type="select"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.service_id || ""}
                          invalid={validation.touched.service_id && validation.errors.service_id}
                        >
                          <option value="">Select Service</option>
                          {services.map((service) => (
                            <option key={service.id} value={service.id}>
                              {service.title} ({service.duration} min)
                            </option>
                          ))}
                        </Input>
                        {validation.touched.service_id && validation.errors.service_id && (
                          <FormFeedback type="invalid">{validation.errors.service_id}</FormFeedback>
                        )}
                      </div>

                      <div className="mb-3">
                        <Label>Employee</Label>
                        <Input
                          name="employee_id"
                          type="select"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.employee_id || ""}
                          invalid={validation.touched.employee_id && validation.errors.employee_id}
                        >
                          <option value="">Select Employee</option>
                          {employees.map((employee) => (
                            <option key={employee.id} value={employee.id}>
                              {employee.name}
                            </option>
                          ))}
                        </Input>
                        {validation.touched.employee_id && validation.errors.employee_id && (
                          <FormFeedback type="invalid">{validation.errors.employee_id}</FormFeedback>
                        )}
                      </div>

                      <div className="mb-3">
                        <Label>Date and Time</Label>
                        <Input
                          name="booking_time"
                          type="datetime-local"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.booking_time || ""}
                          invalid={validation.touched.booking_time && validation.errors.booking_time}
                        />
                        {validation.touched.booking_time && validation.errors.booking_time && (
                          <FormFeedback type="invalid">{validation.errors.booking_time}</FormFeedback>
                        )}
                      </div>

                      <div className="d-flex justify-content-end gap-2">
                        {isEdit && (
                          <Button color="danger" outline onClick={handleDeleteEvent}>
                            Delete
                          </Button>
                        )}
                        <Button color="secondary" outline onClick={toggle}>
                          Cancel
                        </Button>
                        <Button color="primary" type="submit">
                          {isEdit ? "Update" : "Save"}
                        </Button>
                      </div>
                    </Form>
                  </ModalBody>
                </div>
              </Modal>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

Calender.propTypes = {
  events: PropTypes.array,
  employees: PropTypes.array,
  services: PropTypes.array,
};

export default Calender;