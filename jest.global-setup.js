// Prayer times and day keys depend on the device time zone; pin it so tests are the same everywhere.
module.exports = async () => {
  process.env.TZ = 'Asia/Karachi';
};
