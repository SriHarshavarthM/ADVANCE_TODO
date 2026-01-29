const Loader = ({ size = 'md', fullPage = false }) => {
    const sizeMap = {
        sm: 16,
        md: 24,
        lg: 40,
        xl: 60
    };

    const spinnerSize = sizeMap[size] || 24;

    if (fullPage) {
        return (
            <div className="loading-page">
                <div
                    className="spinner"
                    style={{
                        width: spinnerSize,
                        height: spinnerSize
                    }}
                />
            </div>
        );
    }

    return (
        <div
            className="spinner"
            style={{
                width: spinnerSize,
                height: spinnerSize
            }}
        />
    );
};

export default Loader;
